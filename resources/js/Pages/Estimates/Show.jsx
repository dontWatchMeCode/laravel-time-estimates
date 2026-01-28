// External imports
import { useState, useEffect, useCallback } from 'react';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Reorder } from 'framer-motion';
import axios from 'axios';

// Layout
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

// Hooks
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useIdleDetection } from '@/hooks/useIdleDetection';
import { useConfirmModal } from '@/hooks/useConfirmModal';
import { useSimilarEstimates } from '@/hooks/useSimilarEstimates';

// UI Components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

// Icons
import { ArrowLeft, Copy, Tag as TagIcon, Eye, EyeOff, Sparkles } from 'lucide-react';

// Estimate components
import {
    EstimateSummaryCards,
    RowItem,
    ImportRowsModal,
    AssignUsersModal,
    SettingsModal,
    FinalizeModal,
    UnlockModal,
    SimilarProjectsList,
    VersionHistory,
    TeamAssignments,
} from '@/components/estimates';

// Modals
import AlertModal from '@/Components/AlertModal';
import ConfirmModal from '@/Components/ConfirmModal';

// Utils
import { cn } from '@/lib/utils';

/**
 * @typedef {Object} Props
 * @property {{
 *   user: {
 *     id: number;
 *     name: string;
 *     email: string;
 *     role: string;
 *     isAdmin: boolean;
 *     isManager: boolean;
 *     canManageProjectTypes: boolean;
 *     canManageUsers: boolean;
 *     impersonatedBy: number | null;
 *     email_notifications_enabled: boolean;
 *   } | null;
 *   isImpersonating: boolean;
 * }} auth
 * @property {{
 *   id: number;
 *   title: string;
 *   client_name: string;
 *   status: string;
 *   hourly_rate: string | null;
 *   buffer_factor: number | null;
 *   is_blind: boolean;
 *   tags: Array<{ id: number; name: string; }>;
 *   project_type_id: number | null;
 *   estimate_type: string;
 *   rows: Array<any>;
 *   assignedUsers: Array<any>;
 * }} estimate
 * @property {boolean} isAdmin
 * @property {Array<{ id: number; name: string; }>} tags
 * @property {Array<any>} projectTypes
 * @property {boolean} canManageEstimate
 * @property {boolean} canInputOnEstimate
 * @property {boolean} canAssignUsers
 * @property {boolean} canUpdateProjectDetails
 */

/**
 * @param {Props} props
 */
export default function Show({
    auth,
    estimate,
    isAdmin,
    tags,
    projectTypes,
    canManageEstimate,
    canInputOnEstimate,
    canAssignUsers,
    canUpdateProjectDetails,
}) {
    const queryClient = useQueryClient();
    const isAdminOrManager = isAdmin || (auth.user && auth.user.isManager);

    // Local storage state
    const [isLocalBlind, setIsLocalBlind] = useLocalStorage('isLocalBlind', true);
    const [showSummary, setShowSummary] = useLocalStorage('showSummary', true);

    // Idle detection for polling
    const { isIdle } = useIdleDetection(30000);

    // Modal states consolidated
    const [modals, setModals] = useState({
        task: false,
        settings: false,
        finalize: false,
        undoFinalize: false,
        import: false,
        assignUsers: false,
        markdownTask: false,
        formatGuide: false,
    });

    /**
     * @param {string} name
     */
    const openModal = (name) => setModals((prev) => ({ ...prev, [name]: true }));
    /**
     * @param {string} name
     */
    const closeModal = (name) => setModals((prev) => ({ ...prev, [name]: false }));

    // Accordion state
    const [accordionOpen, setAccordionOpen] = useState(/** @type {string | null} */ (null));

    // Import state
    const [selectedRowsToImport, setSelectedRowsToImport] = useState(/** @type {number[]} */ ([]));
    const [selectedUsersToAssign, setSelectedUsersToAssign] = useState(/** @type {number[]} */ ([]));

    // Tags state
    const [availableTags, setAvailableTags] = useState(tags);

    // Confirm/Alert modals
    const { alertModal, confirmModal, showAlert, closeAlert, showConfirm, closeConfirm } =
        useConfirmModal();

    // Similar estimates hook
    const similarEstimates = useSimilarEstimates(estimate.id);

    // Polling for estimate data
    const { data: pollData } = useQuery({
        queryKey: ['estimate', estimate.id],
        queryFn: async () => {
            const response = await axios.get(route('estimates.api.show', estimate.id));
            return response.data.estimate;
        },
        initialData: estimate,
        refetchInterval: isIdle ? 60000 : 3000,
    });

    const currentEstimate = pollData;

    // Calculate stats
    const stats = useEstimateStats(currentEstimate, auth.user?.id, !!isLocalBlind, !!isAdminOrManager);

    // Forms
    const rowForm = useForm({
        estimate_id: estimate.id,
        title: '',
        description: '',
    });

    const finalizeForm = useForm({ status: 'finalized' });
    const undoFinalizeForm = useForm({ status: 'draft' });

    const settingsForm = useForm({
        title: estimate.title,
        client_name: estimate.client_name,
        hourly_rate: estimate.hourly_rate || '',
        buffer_factor: estimate.buffer_factor || '',
        is_blind: estimate.is_blind,
        tags: estimate.tags?.map((tag) => tag.id) || [],
        new_tag_name: '',
        project_type_id: estimate.project_type_id || '',
    });

    // Sync settings form when modal opens
    useEffect(() => {
        if (modals.settings) {
            settingsForm.setData({
                title: estimate.title,
                client_name: estimate.client_name,
                hourly_rate: estimate.hourly_rate || '',
                buffer_factor: estimate.buffer_factor || '',
                is_blind: estimate.is_blind,
                tags: estimate.tags?.map((tag) => tag.id) || [],
                new_tag_name: '',
                project_type_id: estimate.project_type_id || '',
            });
        }
    }, [modals.settings]);

    // Users query
    const { data: usersData } = useQuery({
        queryKey: ['users'],
        queryFn: async () => {
            const response = await axios.get(route('admin.users.api'));
            return response.data.users;
        },
    });

    // Handlers
    /**
     * @param {import('react').FormEvent<HTMLFormElement>} e
     */
    const submitRow = (e) => {
        e.preventDefault();
        const previousData = queryClient.getQueryData(['estimate', estimate.id]);
        const tempId = -Date.now();

        queryClient.setQueryData(['estimate', estimate.id], (/** @type {any} */ old) => {
            if (!old || typeof old !== 'object') return old;
            return {
                ...old,
                rows: [
                    ...(old.rows || []),
                    {
                        id: tempId,
                        title: rowForm.data.title,
                        description: rowForm.data.description,
                        order: (old.rows || []).length,
                        is_suggested: false,
                        inputs: [],
                    },
                ],
            };
        });

        rowForm.post(route('rows.store'), {
            onSuccess: () => {
                rowForm.reset();
                closeModal('task');
                queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] });
            },
            onError: () => {
                queryClient.setQueryData(['estimate', estimate.id], previousData);
            },
        });
    };

    const handleFinalize = () => openModal('finalize');

    const confirmFinalize = () => {
        closeModal('finalize');
        finalizeForm.patch(route('estimates.update', estimate.id), {
            onSuccess: () => queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] }),
        });
    };

    const handleUndoFinalize = () => openModal('undoFinalize');

    const confirmUndoFinalize = () => {
        closeModal('undoFinalize');
        undoFinalizeForm.patch(route('estimates.update', estimate.id), {
            onSuccess: () => queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] }),
        });
    };

    /**
     * @param {import('react').FormEvent<HTMLFormElement>} e
     */
    const handleUpdateSettings = (e) => {
        e.preventDefault();
        settingsForm.patch(route('estimates.update', estimate.id), {
            onSuccess: () => {
                closeModal('settings');
                queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] });
                settingsForm.setData('new_tag_name', '');
            },
        });
    };

    /**
     * @param {Array<any>} newOrder
     */
    const handleReorder = (newOrder) => {
        const previousData = queryClient.getQueryData(['estimate', estimate.id]);

        queryClient.setQueryData(['estimate', estimate.id], (/** @type {any} */ old) => {
            if (!old || typeof old !== 'object') return old;
            return {
                ...old,
                rows: newOrder,
            };
        });

        axios
            .post(route('rows.reorder'), {
                estimate_id: estimate.id,
                ids: newOrder.map((/** @type {any} */ r) => r.id),
            })
            .then(() => {
                queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] });
            })
            .catch(() => {
                queryClient.setQueryData(['estimate', estimate.id], previousData);
            });
    };

    const handleConvertToDetailed = () => {
        showConfirm(
            'Convert to Detailed',
            'Convert this rough estimate to a detailed estimate? This will create a new detailed estimate with all tasks and inputs copied over.',
            () => {
                router.post(
                    route('estimates.duplicate', estimate.id),
                    {},
                    { preserveScroll: true }
                );
            }
        );
    };

    /**
     * @param {string} tagName
     */
    const handleAddNewTag = async (tagName) => {
        try {
            const response = await axios.post(route('tags.store'), { name: tagName });
            const newTag = response.data.tag;
            settingsForm.setData('new_tag_name', '');
            settingsForm.setData('tags', [...(settingsForm.data.tags || []), newTag.id]);
            setAvailableTags([...availableTags, newTag]);
            queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] });
        } catch (error) {
            // @ts-ignore - axios error type
            if (error.response?.status === 422) {
                showAlert('Error', 'Tag name already exists');
            } else {
                showAlert('Error', 'Failed to create tag. Please try again.');
            }
        }
    };

    const handleImportRows = async () => {
        try {
            await axios.post(route('estimates.import-rows', estimate.id), {
                source_estimate_id: similarEstimates.selectedEstimate?.id,
                row_ids: selectedRowsToImport,
            });
            closeModal('import');
            setSelectedRowsToImport([]);
            similarEstimates.setSelectedEstimate(null);
            queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] });
        } catch (error) {
            showAlert('Error', 'Failed to import rows. Please try again.');
        }
    };

    /**
     * @param {number} rowId
     */
    const handleConfirmRow = async (rowId) => {
        try {
            await axios.patch(route('rows.update', rowId), { is_suggested: false });
            queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] });
        } catch (error) {
            showAlert('Error', 'Failed to confirm row. Please try again.');
        }
    };

    /**
     * @param {number | null} rowId
     */
    const handleToggleRowToImport = (rowId) => {
        if (rowId === null) {
            const allRowIds = similarEstimates.selectedEstimateData?.rows?.map((/** @type {any} */ r) => r.id) || [];
            setSelectedRowsToImport((prev) =>
                prev.length === allRowIds.length && allRowIds.length > 0 ? [] : allRowIds
            );
        } else {
            setSelectedRowsToImport((prev) =>
                prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId]
            );
        }
    };

    const handleAssignUsers = async () => {
        if (selectedUsersToAssign.length === 0) {
            showAlert('Validation Error', 'Please select at least one user to assign.');
            return;
        }

        try {
            await axios.post(route('estimates.assign', estimate.id), {
                user_ids: selectedUsersToAssign,
                role: 'assigned',
            });
            closeModal('assignUsers');
            setSelectedUsersToAssign([]);
            queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] });
        } catch (error) {
            showAlert('Error', 'Failed to assign users. Please try again.');
        }
    };

    /**
     * @param {number} userId
     */
    const handleUnassignUser = async (userId) => {
        showConfirm('Remove User', 'Remove this user from the estimate?', async () => {
            try {
                await axios.post(route('estimates.unassign', estimate.id), { user_id: userId });
                queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] });
            } catch (error) {
                showAlert('Error', 'Failed to unassign user. Please try again.');
            }
        });
    };

    /**
     * @param {Array<{title: string, description: string}>} tasks
     */
    const handleSubmitMarkdownTasks = async (tasks) => {
        try {
            for (const task of tasks) {
                await axios.post(route('rows.store'), {
                    estimate_id: estimate.id,
                    title: task.title,
                    description: task.description,
                });
            }
            closeModal('markdownTask');
            queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] });
        } catch (error) {
            showAlert('Error', 'Failed to create tasks. Please try again.');
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <EstimateHeader
                    estimate={estimate}
                    canManageEstimate={canManageEstimate}
                    isSettingsOpen={modals.settings}
                    onOpenSettings={() => openModal('settings')}
                    onCloseSettings={() => closeModal('settings')}
                    settingsForm={settingsForm}
                    availableTags={availableTags}
                    onUpdateSettings={handleUpdateSettings}
                    onAddNewTag={handleAddNewTag}
                    finalizeForm={finalizeForm}
                    undoFinalizeForm={undoFinalizeForm}
                    onFinalize={handleFinalize}
                    onUndoFinalize={handleUndoFinalize}
                    onConvertToDetailed={handleConvertToDetailed}
                    projectTypes={projectTypes}
                    canUpdateProjectDetails={canUpdateProjectDetails}
                />
            }
        >
            <Head title={`Estimate - ${estimate.title}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <EstimateSummaryCards
                        stats={stats}
                        estimate={estimate}
                        showSummary={showSummary}
                    />

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                        <div className="space-y-6 lg:col-span-3">
                            <TasksSection
                                estimate={estimate}
                                stats={stats}
                                auth={auth}
                                isAdminOrManager={isAdminOrManager}
                                isLocalBlind={isLocalBlind}
                                setIsLocalBlind={setIsLocalBlind}
                                showSummary={showSummary}
                                setShowSummary={setShowSummary}
                                canManageEstimate={canManageEstimate}
                                canInputOnEstimate={canInputOnEstimate}
                                rowForm={rowForm}
                                onSubmitRow={submitRow}
                                onReorder={handleReorder}
                                onConfirmRow={handleConfirmRow}
                                showAlert={showAlert}
                                showConfirm={showConfirm}
                                isTaskModalOpen={modals.task}
                                onOpenTaskModal={() => openModal('task')}
                                onCloseTaskModal={() => closeModal('task')}
                                isMarkdownTaskModalOpen={modals.markdownTask}
                                onOpenMarkdownTaskModal={() => openModal('markdownTask')}
                                onCloseMarkdownTaskModal={() => closeModal('markdownTask')}
                                onSubmitMarkdownTasks={handleSubmitMarkdownTasks}
                            />
                        </div>

                        <SidebarSection
                            estimate={estimate}
                            accordionOpen={accordionOpen}
                            setAccordionOpen={setAccordionOpen}
                            similarEstimates={similarEstimates}
                            projectTypes={projectTypes}
                            availableTags={availableTags}
                            onOpenImportModal={() => openModal('import')}
                            canAssignUsers={canAssignUsers}
                            onOpenAssignModal={() => openModal('assignUsers')}
                            onUnassignUser={handleUnassignUser}
                        />
                    </div>
                </div>
            </div>

            {/* Modals */}
            <FinalizeModal
                isOpen={modals.finalize}
                onClose={() => closeModal('finalize')}
                onConfirm={confirmFinalize}
                processing={finalizeForm.processing}
            />
            <UnlockModal
                isOpen={modals.undoFinalize}
                onClose={() => closeModal('undoFinalize')}
                onConfirm={confirmUndoFinalize}
                processing={undoFinalizeForm.processing}
            />
            <ImportRowsModal
                sourceEstimate={similarEstimates.selectedEstimateData}
                isOpen={modals.import}
                onClose={() => closeModal('import')}
                onImport={handleImportRows}
                selectedRows={selectedRowsToImport}
                onToggleRow={handleToggleRowToImport}
            />
            <AssignUsersModal
                isOpen={modals.assignUsers}
                onClose={() => closeModal('assignUsers')}
                onAssign={handleAssignUsers}
                users={usersData}
                assignedUsers={estimate.assignedUsers}
                selectedUsers={selectedUsersToAssign}
                setSelectedUsers={setSelectedUsersToAssign}
            />
            <AlertModal
                show={alertModal.show}
                title={alertModal.title}
                message={alertModal.message}
                onClose={closeAlert}
            />
            <ConfirmModal
                show={confirmModal.show}
                title={confirmModal.title}
                message={confirmModal.message}
                onClose={closeConfirm}
                onConfirm={confirmModal.onConfirm || (() => {})}
            />
        </AuthenticatedLayout>
    );
}

/**
 * Custom hook to calculate estimate statistics.
 * @param {any} estimate
 * @param {number | undefined} userId
 * @param {boolean} isLocalBlind
 * @param {boolean} isAdminOrManager
 */
function useEstimateStats(estimate, userId, isLocalBlind, isAdminOrManager) {
    const isBlind =
        ((estimate.is_blind && !isAdminOrManager) || isLocalBlind) && estimate.status === 'draft';

    let totalMeanHours = 0;
    const rowStats = (estimate.rows || []).map((/** @type {any} */ row) => {
        const inputs = row.inputs || [];
        const totalInputsCount = inputs.length;

        const visibleInputs = isBlind
            ? inputs.filter((/** @type {any} */ i) => i.user_id === userId && i.hours !== undefined)
            : inputs.filter((/** @type {any} */ i) => i.hours !== undefined);

        const vCount = visibleInputs.length;
        const sum = visibleInputs.reduce((/** @type {number} */ acc, /** @type {any} */ input) => acc + parseFloat(input.hours || 0), 0);
        const mean = vCount > 0 ? sum / vCount : 0;
        const avgConfidence =
            vCount > 0
                ? visibleInputs.reduce((/** @type {number} */ acc, /** @type {any} */ input) => acc + (input.confidence || 0), 0) / vCount
                : 0;

        totalMeanHours += mean;

        return {
            id: row.id,
            mean,
            avgConfidence,
            count: vCount,
            totalActualCount: totalInputsCount,
        };
    });

    const bufferFactor = estimate.buffer_factor || 1;
    const hourlyRate = estimate.hourly_rate ? parseFloat(estimate.hourly_rate) : 0;
    const bufferedHours = totalMeanHours * bufferFactor;
    const totalCost = bufferedHours * hourlyRate;

    return {
        rowStats,
        totalMeanHours,
        bufferedHours,
        totalCost,
        isBlind,
        hasSensitiveData:
            estimate.buffer_factor !== undefined && estimate.hourly_rate !== undefined,
    };
}

/**
 * Estimate header component.
 * @param {any} props
 */
// @ts-ignore
function EstimateHeader({
    estimate,
    canManageEstimate,
    isSettingsOpen,
    onOpenSettings,
    onCloseSettings,
    settingsForm,
    availableTags,
    onUpdateSettings,
    onAddNewTag,
    finalizeForm,
    undoFinalizeForm,
    onFinalize,
    onUndoFinalize,
    onConvertToDetailed,
    projectTypes,
    canUpdateProjectDetails,
}) {
    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <Link
                    href={route('estimates.index')}
                    className="rounded-full p-2 transition-colors hover:bg-secondary"
                >
                    <ArrowLeft className="h-5 w-5 text-foreground" />
                </Link>
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-xl font-semibold leading-tight text-foreground">
                            {estimate.title}
                        </h2>
                        <Badge variant={estimate.status === 'finalized' ? 'default' : 'secondary'}>
                            {estimate.status.toUpperCase()}
                        </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Client: {estimate.client_name}</p>
                    {estimate.tags && estimate.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <TagIcon className="h-3 w-3 text-muted-foreground" />
                            <div className="flex flex-wrap gap-1.5">
                                {estimate.tags.map((/** @type {any} */ tag) => (
                                    <Badge key={tag.id} variant="secondary" className="text-[10px]">
                                        {tag.name}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <div className="flex gap-2">
                {canManageEstimate && (
                    <SettingsModal
                        isOpen={isSettingsOpen}
                        onOpenChange={(/** @type {boolean} */ open) => (open ? onOpenSettings() : onCloseSettings())}
                        settingsForm={settingsForm}
                        estimate={estimate}
                        availableTags={availableTags}
                        onUpdateSettings={onUpdateSettings}
                        onAddNewTag={onAddNewTag}
                        projectTypes={projectTypes}
                        canUpdateProjectDetails={canUpdateProjectDetails}
                    />
                )}
                {estimate.estimate_type === 'rough' && (
                    <Button variant="outline" onClick={onConvertToDetailed}>
                        <Copy className="mr-2 h-4 w-4" />
                        Convert to Detailed
                    </Button>
                )}
                {canManageEstimate &&
                    (estimate.status === 'draft' ? (
                        <Button
                            variant="outline"
                            onClick={onFinalize}
                            disabled={finalizeForm.processing}
                        >
                            Finalize & Lock
                        </Button>
                    ) : (
                        <Button
                            variant="outline"
                            onClick={onUndoFinalize}
                            disabled={undoFinalizeForm.processing}
                        >
                            Unlock Estimate
                        </Button>
                    ))}
            </div>
        </div>
    );
}

/**
 * Tasks section component.
 * @param {any} props
 */
function TasksSection({
    estimate,
    stats,
    auth,
    isAdminOrManager,
    isLocalBlind,
    setIsLocalBlind,
    showSummary,
    setShowSummary,
    canManageEstimate,
    canInputOnEstimate,
    rowForm,
    onSubmitRow,
    onReorder,
    onConfirmRow,
    showAlert,
    showConfirm,
    isTaskModalOpen,
    onOpenTaskModal,
    onCloseTaskModal,
    isMarkdownTaskModalOpen,
    onOpenMarkdownTaskModal,
    onCloseMarkdownTaskModal,
    onSubmitMarkdownTasks,
}) {
    return (
        <div className="overflow-hidden border border-border bg-card p-6 shadow-sm sm:rounded-lg">
            <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-medium">Tasks & Calculations</h3>
                <div className="flex items-center gap-4">
                    <SummaryToggle showSummary={showSummary} setShowSummary={setShowSummary} />
                    {estimate.status === 'draft' && (isAdminOrManager || !estimate.is_blind) && (
                        <BlindToggle
                            isLocalBlind={isLocalBlind}
                            setIsLocalBlind={setIsLocalBlind}
                        />
                    )}
                    {estimate.status === 'draft' && canManageEstimate && (
                        <>
                            <AddTaskDialog
                                isOpen={isTaskModalOpen}
                                onOpenChange={(/** @type {boolean} */ open) =>
                                    open ? onOpenTaskModal() : onCloseTaskModal()
                                }
                                rowForm={rowForm}
                                onSubmit={onSubmitRow}
                            />
                            <AddMultipleTasksDialog
                                isOpen={isMarkdownTaskModalOpen}
                                onOpenChange={(/** @type {boolean} */ open) =>
                                    open ? onOpenMarkdownTaskModal() : onCloseMarkdownTaskModal()
                                }
                                onSubmit={onSubmitMarkdownTasks}
                                showAlert={showAlert}
                            />
                        </>
                    )}
                </div>
            </div>

            <TasksTable
                estimate={estimate}
                stats={stats}
                auth={auth}
                canInputOnEstimate={canInputOnEstimate}
                onReorder={onReorder}
                onConfirmRow={onConfirmRow}
                showAlert={showAlert}
                showConfirm={showConfirm}
            />
        </div>
    );
}

/**
 * Summary toggle switch.
 * @param {any} props
 */
function SummaryToggle({ showSummary, setShowSummary }) {
    return (
        <div
            className="flex cursor-pointer select-none items-center gap-2 rounded-full border border-border/50 bg-secondary/30 px-3 py-1 transition-colors hover:bg-secondary/50"
            onClick={() => setShowSummary(!showSummary)}
        >
            <span className="whitespace-nowrap text-[10px] font-bold uppercase text-muted-foreground">
                {showSummary ? 'Hide Summary' : 'Show Summary'}
            </span>
            <Switch
                checked={showSummary}
                onCheckedChange={setShowSummary}
                onClick={(e) => e.stopPropagation()}
            />
        </div>
    );
}

/**
 * Blind mode toggle switch.
 * @param {any} props
 */
function BlindToggle({ isLocalBlind, setIsLocalBlind }) {
    return (
        <div
            className="flex cursor-pointer select-none items-center gap-2 rounded-full border border-border/50 bg-secondary/50 px-3 py-1 transition-colors hover:bg-secondary/70"
            onClick={() => setIsLocalBlind(!isLocalBlind)}
        >
            <span className="whitespace-nowrap text-[10px] font-bold uppercase text-muted-foreground">
                {isLocalBlind ? 'Only my estimate' : 'All estimates'}
            </span>
            <Switch
                checked={!isLocalBlind}
                onCheckedChange={(checked) => setIsLocalBlind(!checked)}
                onClick={(e) => e.stopPropagation()}
            />
            {isLocalBlind ? (
                <EyeOff className="h-3 w-3 text-muted-foreground" />
            ) : (
                <Eye className="h-3 w-3 text-primary" />
            )}
        </div>
    );
}

/**
 * Add task dialog.
 * @param {any} props
 */
function AddTaskDialog({ isOpen, onOpenChange, rowForm, onSubmit }) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button size="sm">Add Task</Button>
            </DialogTrigger>
            <DialogContent>
                <form onSubmit={onSubmit}>
                    <DialogHeader>
                        <DialogTitle>Add New Task</DialogTitle>
                        <DialogDescription>Add a task to the estimate skeleton.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2 text-left">
                            <Label htmlFor="row-title">Task Title</Label>
                            <Input
                                id="row-title"
                                value={rowForm.data.title}
                                onChange={(e) => rowForm.setData('title', e.target.value)}
                                required
                            />
                        </div>
                        <div className="grid gap-2 text-left">
                            <Label htmlFor="row-desc">Description (Optional)</Label>
                            <Textarea
                                id="row-desc"
                                value={rowForm.data.description}
                                onChange={(e) => rowForm.setData('description', e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={rowForm.processing}>
                            Add Task
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Add multiple tasks dialog.
 * @param {any} props
 */
function AddMultipleTasksDialog({ isOpen, onOpenChange, onSubmit, showAlert }) {
    const [markdownInput, setMarkdownInput] = useState('');
    const [tasksPreview, setTasksPreview] = useState(/** @type {Array<{title: string, description: string, level: number}>} */ ([]));
    const [isFormatModalOpen, setIsFormatModalOpen] = useState(false);

    /**
     * @param {string} text
     */
    const parseMarkdownTasks = (text) => {
        const lines = text.split('\n');
        const tasks = [];
        let currentTask = null;

        for (const line of lines) {
            const trimmed = line.trim();
            const headingMatch = trimmed.match(/^(#+)\s+(.+)/);
            if (headingMatch) {
                if (currentTask) {
                    currentTask.description = currentTask.description.trim();
                    tasks.push(currentTask);
                }
                currentTask = {
                    title: headingMatch[2].trim(),
                    description: '',
                    level: headingMatch[1].length,
                };
            } else if (currentTask) {
                currentTask.description += (currentTask.description ? '\n' : '') + line;
            } else if (trimmed) {
                currentTask = { title: trimmed, description: '', level: 1 };
                tasks.push(currentTask);
                currentTask = null;
            }
        }

        if (currentTask) {
            currentTask.description = currentTask.description.trim();
            tasks.push(currentTask);
        }

        return tasks;
    };

    /**
     * @param {import('react').ChangeEvent<HTMLTextAreaElement>} e
     */
    const handleInputChange = (e) => {
        const input = e.target.value;
        setMarkdownInput(input);
        setTasksPreview(parseMarkdownTasks(input));
    };

    const handleSubmit = async () => {
        if (tasksPreview.length === 0) {
            showAlert('Validation Error', 'No tasks to create. Please enter markdown text.');
            return;
        }
        await onSubmit(tasksPreview);
        setMarkdownInput('');
        setTasksPreview([]);
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onOpenChange}>
                <DialogTrigger asChild>
                    <Button size="sm" variant="secondary">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Add Multiple
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                    <DialogHeader>
                        <DialogTitle>Add Multiple Tasks</DialogTitle>
                        <DialogDescription>
                            Use markdown to create multiple tasks at once.
                            <button
                                type="button"
                                onClick={() => setIsFormatModalOpen(true)}
                                className="ml-2 text-primary underline"
                            >
                                View format guide
                            </button>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="markdown-input">Markdown Input</Label>
                            <Textarea
                                id="markdown-input"
                                placeholder={`# Task 1\nDescription for task 1\n\n# Task 2`}
                                value={markdownInput}
                                onChange={handleInputChange}
                                rows={12}
                                className="font-mono text-sm"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label>Preview</Label>
                            <div className="h-[300px] overflow-y-auto rounded-md border bg-muted p-4">
                                {tasksPreview.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        Enter markdown to see preview
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {tasksPreview.map((task, index) => (
                                            <div
                                                key={index}
                                                className="rounded-md border bg-card p-3"
                                            >
                                                <h4 className="text-sm font-medium">
                                                    {task.title}
                                                </h4>
                                                {task.description && (
                                                    <p className="mt-1 whitespace-pre-wrap text-xs text-muted-foreground">
                                                        {task.description}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setMarkdownInput('');
                                setTasksPreview([]);
                            }}
                        >
                            Clear
                        </Button>
                        <Button onClick={handleSubmit} disabled={tasksPreview.length === 0}>
                            Create {tasksPreview.length} Task{tasksPreview.length !== 1 ? 's' : ''}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isFormatModalOpen} onOpenChange={setIsFormatModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Markdown Format Guide</DialogTitle>
                        <DialogDescription>
                            Use markdown headings to structure your tasks.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <h4 className="mb-2 font-medium">Multiple Tasks</h4>
                            <pre className="block whitespace-pre-wrap rounded bg-muted p-2 font-mono text-sm">{`# First Task\n# Second Task\n# Third Task`}</pre>
                        </div>
                        <div>
                            <h4 className="mb-2 font-medium">Tasks with Descriptions</h4>
                            <pre className="block whitespace-pre-wrap rounded bg-muted p-2 font-mono text-sm">{`# Setup Database\nConfigure PostgreSQL connection\n\n# Create User Auth\nImplement login endpoints`}</pre>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={() => setIsFormatModalOpen(false)}>Got it</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

/**
 * Tasks table component.
 * @param {any} props
 */
function TasksTable({
    estimate,
    stats,
    auth,
    canInputOnEstimate,
    onReorder,
    onConfirmRow,
    showAlert,
    showConfirm,
}) {
    const gridCols =
        estimate.status === 'draft'
            ? 'grid-cols-[minmax(200px,2fr)_220px_100px_120px_100px_100px]'
            : 'grid-cols-[minmax(200px,2fr)_220px_100px_120px_100px]';

    return (
        <div className="w-full text-sm">
            <div className={cn('grid border-b font-medium text-muted-foreground', gridCols)}>
                <div className="flex h-10 items-center px-2">Task</div>
                <div className="flex h-10 items-center px-2">Your Input</div>
                <div className="flex h-10 items-center px-2">Team Mean</div>
                <div className="flex h-10 items-center px-2">Team Confidence</div>
                <div className="flex h-10 items-center px-2">Team</div>
                {estimate.status === 'draft' && (
                    <div className="flex h-10 items-center justify-end px-2">Actions</div>
                )}
            </div>

            {estimate.status === 'draft' && estimate.rows.length > 0 ? (
                <Reorder.Group axis="y" values={estimate.rows} onReorder={onReorder}>
                    {estimate.rows.map((/** @type {any} */ row) => (
                        <RowItem
                            key={row.id}
                            row={row}
                            estimateStatus={estimate.status}
                            userId={auth.user?.id}
                            stats={stats.rowStats.find((/** @type {any} */ s) => s.id === row.id)}
                            isBlind={stats.isBlind}
                            canInputOnEstimate={canInputOnEstimate}
                            onConfirmRow={onConfirmRow}
                            showConfirm={showConfirm}
                        />
                    ))}
                </Reorder.Group>
            ) : (
                <div>
                    {estimate.rows.map((/** @type {any} */ row) => (
                        <RowItem
                            key={row.id}
                            row={row}
                            estimateStatus={estimate.status}
                            userId={auth.user?.id}
                            stats={stats.rowStats.find((/** @type {any} */ s) => s.id === row.id)}
                            isBlind={stats.isBlind}
                            canInputOnEstimate={canInputOnEstimate}
                            onConfirmRow={onConfirmRow}
                            showConfirm={showConfirm}
                        />
                    ))}
                    {estimate.rows.length === 0 && (
                        <div className="py-12 text-center text-muted-foreground">
                            No tasks added yet.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/**
 * Sidebar section component.
 * @param {any} props
 */
function SidebarSection({
    estimate,
    accordionOpen,
    setAccordionOpen,
    similarEstimates,
    projectTypes,
    availableTags,
    onOpenImportModal,
    canAssignUsers,
    onOpenAssignModal,
    onUnassignUser,
}) {
    return (
        <div className="transition-all duration-300 animate-in fade-in slide-in-from-right-2 lg:col-span-1">
            <Card className="sticky top-4 border-border bg-card">
                <SimilarProjectsList
                    isOpen={accordionOpen === 'similar'}
                    onToggle={() =>
                        setAccordionOpen(accordionOpen === 'similar' ? null : 'similar')
                    }
                    searchQuery={similarEstimates.searchQuery}
                    onSearchQueryChange={similarEstimates.setSearchQuery}
                    projectTypeFilter={similarEstimates.projectTypeFilter}
                    onProjectTypeFilterChange={similarEstimates.setProjectTypeFilter}
                    tagFilters={similarEstimates.tagFilters}
                    onAddTagFilter={similarEstimates.addTagFilter}
                    onRemoveTagFilter={similarEstimates.removeTagFilter}
                    onClearTagFilters={similarEstimates.clearTagFilters}
                    projectTypes={projectTypes}
                    availableTags={availableTags}
                    similarEstimates={similarEstimates.similarEstimates}
                    isLoading={similarEstimates.isLoading}
                    selectedEstimate={similarEstimates.selectedEstimate}
                    onSelectEstimate={similarEstimates.setSelectedEstimate}
                    selectedEstimateData={similarEstimates.selectedEstimateData}
                    isLoadingSelected={similarEstimates.isLoadingSelected}
                    selectedEstimateError={similarEstimates.selectedError}
                    onImport={onOpenImportModal}
                    hasActiveFilters={similarEstimates.hasActiveFilters}
                />
                <VersionHistory
                    isOpen={accordionOpen === 'version'}
                    onToggle={() =>
                        setAccordionOpen(accordionOpen === 'version' ? null : 'version')
                    }
                    estimate={estimate}
                />
                <TeamAssignments
                    isOpen={accordionOpen === 'team'}
                    onToggle={() => setAccordionOpen(accordionOpen === 'team' ? null : 'team')}
                    assignedUsers={estimate.assignedUsers}
                    onUnassignUser={onUnassignUser}
                    onOpenAssignModal={onOpenAssignModal}
                    canAssignUsers={canAssignUsers}
                />
            </Card>
        </div>
    );
}
