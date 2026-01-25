import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Pencil, Trash2, RotateCcw, Settings, Eye, EyeOff, ArrowUp, ArrowDown, ChevronDown, ChevronUp, ArrowLeft, Copy, GitBranch, X, Tag as TagIcon, Check, Sparkles, Users, UserPlus, UserMinus } from 'lucide-react';
import axios from 'axios';
import { cn } from '@/lib/utils';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import ClientAutocomplete from '@/components/ClientAutocomplete';
import AlertModal from '@/Components/AlertModal';
import ConfirmModal from '@/Components/ConfirmModal';

export default function Show({ auth, estimate: initialEstimate, isAdmin, tags: initialAvailableTags, projectTypes }) {
    const queryClient = useQueryClient();
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [isFinalizeModalOpen, setIsFinalizeModalOpen] = useState(false);
    const [isUndoFinalizeModalOpen, setIsUndoFinalizeModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [availableTags, setAvailableTags] = useState(initialAvailableTags);
    const [selectedSimilarEstimate, setSelectedSimilarEstimate] = useState(null);
    const [accordionOpen, setAccordionOpen] = useState(null);
    const [selectedRowsToImport, setSelectedRowsToImport] = useState([]);
    const [isAssignUsersModalOpen, setIsAssignUsersModalOpen] = useState(false);
    const [selectedUsersToAssign, setSelectedUsersToAssign] = useState([]);
    const [similarSearchQuery, setSimilarSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
    const searchDebounceRef = useRef(null);
    const [similarProjectTypeFilter, setSimilarProjectTypeFilter] = useState('');
    const [similarTagFilters, setSimilarTagFilters] = useState([]);
    const isAdminOrManager = isAdmin || auth.user.isManager;

    const [alertModal, setAlertModal] = useState({ show: false, title: '', message: '' });
    const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', onConfirm: null });

    const showAlert = useCallback((title, message) => {
        setAlertModal({ show: true, title, message });
    }, []);

    const showConfirm = useCallback((title, message, onConfirm) => {
        setConfirmModal({ show: true, title, message, onConfirm });
    }, []);

    const [isLocalBlind, setIsLocalBlind] = useLocalStorage('isLocalBlind', true);
    const [showSummary, setShowSummary] = useLocalStorage('showSummary', true);

    useEffect(() => {
        if (isSettingsModalOpen) {
            settingsForm.setData({
                title: estimate.title,
                client_name: estimate.client_name,
                hourly_rate: estimate.hourly_rate || '',
                buffer_factor: estimate.buffer_factor || '',
                is_blind: estimate.is_blind,
                tags: estimate.tags?.map(tag => tag.id) || [],
                new_tag_name: '',
            });
        }
    }, [isSettingsModalOpen]);

    useEffect(() => {
        if (searchDebounceRef.current) {
            clearTimeout(searchDebounceRef.current);
        }
        searchDebounceRef.current = setTimeout(() => {
            setDebouncedSearchQuery(similarSearchQuery);
        }, 300);

        return () => {
            if (searchDebounceRef.current) {
                clearTimeout(searchDebounceRef.current);
            }
        };
    }, [similarSearchQuery]);

    const { data: pollData } = useQuery({
        queryKey: ['estimate', initialEstimate.id],
        queryFn: async () => {
            const response = await axios.get(route('estimates.api.show', initialEstimate.id));
            return response.data.estimate;
        },
        initialData: initialEstimate,
        refetchInterval: 3000,
    });

    const estimate = pollData;

    const { data: similarEstimatesData, isLoading: isSimilarEstimatesLoading } = useQuery({
        queryKey: ['similar-estimates', estimate.id, debouncedSearchQuery, similarProjectTypeFilter, similarTagFilters.sort()],
        queryFn: async () => {
            const params = {
                exclude_id: estimate.id,
                ...(debouncedSearchQuery && { q: debouncedSearchQuery }),
                ...(similarProjectTypeFilter && { project_type_id: similarProjectTypeFilter }),
                ...(similarTagFilters.length > 0 && { tags: similarTagFilters }),
            };
            const response = await axios.get(route('estimates.search'), { params });
            return Array.isArray(response.data.estimates) ? response.data.estimates : [];
        },
        enabled: accordionOpen === 'similar' || debouncedSearchQuery !== '' || similarProjectTypeFilter !== '' || similarTagFilters.length > 0,
    });

    const hasSidebarContent = (similarEstimatesData && similarEstimatesData.length > 0) ||
        similarSearchQuery !== '' || similarProjectTypeFilter !== '' || similarTagFilters.length > 0 ||
        (estimate.parent !== null || estimate.children?.length > 0) ||
        selectedSimilarEstimate;

    const rowForm = useForm({
        estimate_id: estimate.id,
        title: '',
        description: '',
    });

    const finalizeForm = useForm({
        status: 'finalized',
    });

    const undoFinalizeForm = useForm({
        status: 'draft',
    });

    const settingsForm = useForm({
        title: estimate.title,
        client_name: estimate.client_name,
        hourly_rate: estimate.hourly_rate || '',
        buffer_factor: estimate.buffer_factor || '',
        is_blind: estimate.is_blind,
        tags: estimate.tags?.map(tag => tag.id) || [],
        new_tag_name: '',
    });

    const calculateRowStats = (row, isBlind, currentUserId) => {
        const inputs = row.inputs || [];
        const totalInputsCount = inputs.length;
        
        const visibleInputs = isBlind 
            ? inputs.filter(i => i.user_id === currentUserId && i.hours !== undefined)
            : inputs.filter(i => i.hours !== undefined);

        const vCount = visibleInputs.length;
        const sum = visibleInputs.reduce((acc, input) => acc + parseFloat(input.hours || 0), 0);
        const mean = vCount > 0 ? sum / vCount : 0;
        const avgConfidence = vCount > 0 
            ? visibleInputs.reduce((acc, input) => acc + (input.confidence || 0), 0) / vCount 
            : 0;

        return { mean, avgConfidence, visibleCount: vCount, totalInputsCount };
    };

    const stats = useMemo(() => {
        const isBlind = ((estimate.is_blind && !isAdminOrManager) || isLocalBlind) && estimate.status === 'draft';
        
        let totalMeanHours = 0;
        const rowStats = (estimate.rows || []).map(row => {
            const rowStat = calculateRowStats(row, isBlind, auth.user.id);
            totalMeanHours += rowStat.mean;

            return {
                id: row.id,
                mean: rowStat.mean,
                avgConfidence: rowStat.avgConfidence,
                count: rowStat.visibleCount,
                totalActualCount: rowStat.totalInputsCount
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
            hasSensitiveData: estimate.buffer_factor !== undefined && estimate.hourly_rate !== undefined
        };
    }, [estimate, auth.user.id, isLocalBlind, isAdminOrManager]);

    const submitRow = (e) => {
        e.preventDefault();
        rowForm.post(route('rows.store'), {
            onSuccess: () => {
                rowForm.reset();
                setIsTaskModalOpen(false);
                queryClient.invalidateQueries(['estimate', estimate.id]);
            },
        });
    };

    const handleFinalize = () => {
        setIsFinalizeModalOpen(true);
    };

    const confirmFinalize = () => {
        setIsFinalizeModalOpen(false);
        finalizeForm.patch(route('estimates.update', estimate.id), {
            onSuccess: () => queryClient.invalidateQueries(['estimate', estimate.id])
        });
    };

    const handleUndoFinalize = () => {
        setIsUndoFinalizeModalOpen(true);
    };

    const confirmUndoFinalize = () => {
        setIsUndoFinalizeModalOpen(false);
        undoFinalizeForm.patch(route('estimates.update', estimate.id), {
            onSuccess: () => queryClient.invalidateQueries(['estimate', estimate.id])
        });
    };

    const handleUpdateSettings = (e) => {
        e.preventDefault();
        settingsForm.patch(route('estimates.update', estimate.id), {
            onSuccess: () => {
                setIsSettingsModalOpen(false);
                queryClient.invalidateQueries(['estimate', estimate.id]);
                settingsForm.setData('new_tag_name', '');
            },
        });
    };

    const handleReorder = (rowId, direction) => {
        const rows = [...estimate.rows];
        const index = rows.findIndex(r => r.id === rowId);
        if (index === -1) return;

        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= rows.length) return;

        [rows[index], rows[newIndex]] = [rows[newIndex], rows[index]];

        axios.post(route('rows.reorder'), {
            estimate_id: estimate.id,
            ids: rows.map(r => r.id)
        }).then(() => {
            queryClient.invalidateQueries(['estimate', estimate.id]);
        });
    };

    const handleConvertToDetailed = () => {
        showConfirm(
            'Convert to Detailed',
            'Convert this rough estimate to a detailed estimate? This will create a new detailed estimate with all tasks and inputs copied over.',
            () => {
                router.post(route('estimates.duplicate', estimate.id), {}, {
                    preserveScroll: true,
                });
            }
        );
    };

    const handleAddNewTag = async (tagName) => {
        try {
            const response = await axios.post(route('tags.store'), { name: tagName });
            const newTag = response.data.tag;
            settingsForm.setData('new_tag_name', '');
            settingsForm.setData('tags', [...(settingsForm.data.tags || []), newTag.id]);
            setAvailableTags([...availableTags, newTag]);
            queryClient.invalidateQueries(['estimate', estimate.id]);
        } catch (error) {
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
                source_estimate_id: selectedSimilarEstimate.id,
                row_ids: selectedRowsToImport,
            });
            setIsImportModalOpen(false);
            setSelectedRowsToImport([]);
            setSelectedSimilarEstimate(null);
            queryClient.invalidateQueries(['estimate', estimate.id]);
        } catch (error) {
            showAlert('Error', 'Failed to import rows. Please try again.');
        }
    };

    const handleConfirmRow = async (rowId) => {
        try {
            await axios.patch(route('rows.update', rowId), {
                is_suggested: false,
            });
            queryClient.invalidateQueries(['estimate', estimate.id]);
        } catch (error) {
            showAlert('Error', 'Failed to confirm row. Please try again.');
        }
    };

    const handleToggleRowToImport = (rowId) => {
        if (rowId === null) {
            const allRowIds = selectedSimilarEstimate?.rows?.map(r => r.id) || [];
            setSelectedRowsToImport(prev => 
                prev.length === allRowIds.length && allRowIds.length > 0 ? [] : allRowIds
            );
        } else {
            setSelectedRowsToImport(prev => 
                prev.includes(rowId) ? prev.filter(id => id !== rowId) : [...prev, rowId]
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
            setIsAssignUsersModalOpen(false);
            setSelectedUsersToAssign([]);
            queryClient.invalidateQueries(['estimate', estimate.id]);
        } catch (error) {
            showAlert('Error', 'Failed to assign users. Please try again.');
        }
    };

    const handleUnassignUser = async (userId) => {
        showConfirm(
            'Remove User',
            'Remove this user from the estimate?',
            async () => {
                try {
                    await axios.post(route('estimates.unassign', estimate.id), {
                        user_id: userId,
                    });
                    queryClient.invalidateQueries(['estimate', estimate.id]);
                } catch (error) {
                    showAlert('Error', 'Failed to unassign user. Please try again.');
                }
            }
        );
    };

    const { data: selectedEstimateData, isLoading: isLoadingSelectedEstimate, error: selectedEstimateError } = useQuery({
        queryKey: ['estimate', selectedSimilarEstimate?.id],
        queryFn: async () => {
            const response = await axios.get(route('estimates.api.show', selectedSimilarEstimate.id));
            return response.data.estimate;
        },
        enabled: !!selectedSimilarEstimate,
    });

    const { data: usersData } = useQuery({
        queryKey: ['users'],
        queryFn: async () => {
            const response = await axios.get(route('admin.users.api'));
            return response.data.users;
        },
    });

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link 
                            href={route('estimates.index')}
                            className="p-2 hover:bg-secondary rounded-full transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-foreground" />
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
                                <div className="flex items-center gap-2 flex-wrap mt-2">
                                    <TagIcon className="h-3 w-3 text-muted-foreground" />
                                    <div className="flex gap-1.5 flex-wrap">
                                        {estimate.tags.map(tag => (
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
                        {isAdminOrManager && (
                            <Dialog open={isSettingsModalOpen} onOpenChange={setIsSettingsModalOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline" size="icon">
                                        <Settings className="h-4 w-4" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <form onSubmit={handleUpdateSettings}>
                                        <DialogHeader>
                                            <DialogTitle>Estimate Settings</DialogTitle>
                                            <DialogDescription>Update project details and constants.</DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                             <div className="grid gap-2">
                                                 <Label htmlFor="title">Project Title</Label>
                                                 <Input
                                                     id="title"
                                                     value={settingsForm.data.title}
                                                     onChange={(e) => settingsForm.setData('title', e.target.value)}
                                                     required
                                                 />
                                             </div>
                                             <ClientAutocomplete
                                                 value={settingsForm.data.client_name}
                                                 onChange={(val) => settingsForm.setData('client_name', val)}
                                                 placeholder="e.g., Acme Corp"
                                             />
                                            <div className="grid gap-2">
                                                <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
                                                <Input
                                                    id="hourly_rate"
                                                    type="number"
                                                    value={settingsForm.data.hourly_rate}
                                                    onChange={(e) => settingsForm.setData('hourly_rate', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="buffer_factor">Buffer Factor (e.g. 1.2)</Label>
                                                <Input
                                                    id="buffer_factor"
                                                    type="number"
                                                    step="0.05"
                                                    value={settingsForm.data.buffer_factor}
                                                    onChange={(e) => settingsForm.setData('buffer_factor', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            {estimate.status === 'draft' && (
                                                <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                                                    <div className="space-y-0.3">
                                                        <Label>Enforce blind estimation</Label>
                                                        <p className="text-[10px] text-muted-foreground">
                                                            Hides all team data from everyone until finalized.
                                                        </p>
                                                    </div>
                                                    <Switch
                                                        checked={settingsForm.data.is_blind}
                                                        onCheckedChange={(checked) => settingsForm.setData('is_blind', checked)}
                                                    />
                                                </div>
                                            )}
                                            <div className="grid gap-3">
                                                <Label>Tags</Label>
                                                <div className="space-y-2">
                                                    <div className="flex flex-wrap gap-2 min-h-[38px] p-2 border rounded-md bg-background">
                                                        {settingsForm.data.tags?.map(tagId => {
                                                            const tag = availableTags?.find(t => t.id === tagId);
                                                            if (!tag) return null;
                                                            return (
                                                                <Badge
                                                                    key={tag.id}
                                                                    variant="default"
                                                                    className="flex items-center gap-1"
                                                                >
                                                                    {tag.name}
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const currentTags = settingsForm.data.tags || [];
                                                                            settingsForm.setData('tags', currentTags.filter(id => id !== tag.id));
                                                                        }}
                                                                        className="hover:bg-primary/80 rounded-full p-0.5"
                                                                    >
                                                                        <X className="h-3 w-3" />
                                                                    </button>
                                                                </Badge>
                                                            );
                                                        })}
                                                        <input
                                                            type="text"
                                                            placeholder="Search or create tag..."
                                                            className="flex-1 min-w-[150px] border-0 outline-none bg-transparent text-sm"
                                                            value={settingsForm.data.new_tag_name || ''}
                                                            onChange={(e) => settingsForm.setData('new_tag_name', e.target.value)}
                                                            onKeyPress={(e) => {
                                                                if (e.key === 'Enter' && settingsForm.data.new_tag_name?.trim()) {
                                                                    e.preventDefault();
                                                                    handleAddNewTag(settingsForm.data.new_tag_name.trim());
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                    {(settingsForm.data.new_tag_name || availableTags?.length > 0) && (
                                                        <div className="max-h-[200px] overflow-y-auto border rounded-md bg-background">
                                                            {settingsForm.data.new_tag_name && (
                                                                <button
                                                                    type="button"
                                                                    className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors"
                                                                    onClick={() => handleAddNewTag(settingsForm.data.new_tag_name.trim())}
                                                                >
                                                                    Create "{settingsForm.data.new_tag_name}"
                                                                </button>
                                                            )}
                                                            {!settingsForm.data.new_tag_name && (
                                                                availableTags?.map(tag => (
                                                                    <button
                                                                        type="button"
                                                                        key={tag.id}
                                                                        className={`w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors ${
                                                                            settingsForm.data.tags?.includes(tag.id) ? 'opacity-50' : ''
                                                                        }`}
                                                                        onClick={() => {
                                                                            const currentTags = settingsForm.data.tags || [];
                                                                            if (currentTags.includes(tag.id)) {
                                                                                settingsForm.setData('tags', currentTags.filter(id => id !== tag.id));
                                                                            } else {
                                                                                settingsForm.setData('tags', [...currentTags, tag.id]);
                                                                            }
                                                                            settingsForm.setData('new_tag_name', '');
                                                                        }}
                                                                    >
                                                                        {tag.name}
                                                                        {tag.estimates_count > 0 && (
                                                                            <span className="text-xs text-muted-foreground ml-2">
                                                                                ({tag.estimates_count})
                                                                            </span>
                                                                        )}
                                                                    </button>
                                                                ))
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button type="submit" disabled={settingsForm.processing}>Save Settings</Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}
                        <Dialog open={isFinalizeModalOpen} onOpenChange={setIsFinalizeModalOpen}>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Finalize Estimate</DialogTitle>
                                    <DialogDescription>
                                        Are you sure you want to finalize this estimate? It will be locked for all members and no further changes can be made.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsFinalizeModalOpen(false)}>Cancel</Button>
                                    <Button onClick={confirmFinalize} disabled={finalizeForm.processing}>Finalize & Lock</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                        <Dialog open={isUndoFinalizeModalOpen} onOpenChange={setIsUndoFinalizeModalOpen}>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Unlock Estimate</DialogTitle>
                                    <DialogDescription>
                                        Are you sure you want to unlock this estimate? It will become editable again for all members.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsUndoFinalizeModalOpen(false)}>Cancel</Button>
                                    <Button onClick={confirmUndoFinalize} disabled={undoFinalizeForm.processing}>Unlock</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                        <ImportRowsModal
                            estimate={estimate}
                            sourceEstimate={selectedEstimateData}
                            isOpen={isImportModalOpen}
                            onClose={() => setIsImportModalOpen(false)}
                            onImport={handleImportRows}
                            selectedRows={selectedRowsToImport}
                            onToggleRow={handleToggleRowToImport}
                        />
                        <AssignUsersModal
                            isOpen={isAssignUsersModalOpen}
                            onClose={() => setIsAssignUsersModalOpen(false)}
                            onAssign={handleAssignUsers}
                            users={usersData}
                            assignedUsers={estimate.assignedUsers}
                            currentUserId={auth.user.id}
                            selectedUsers={selectedUsersToAssign}
                            setSelectedUsers={setSelectedUsersToAssign}
                        />
                        {estimate.estimate_type === 'rough' && (
                            <Button variant="outline" onClick={handleConvertToDetailed}>
                                <Copy className="h-4 w-4 mr-2" />
                                Convert to Detailed
                            </Button>
                        )}
                        {isAdminOrManager && (
                            estimate.status === 'draft' ? (
                                <Button variant="outline" onClick={handleFinalize} disabled={finalizeForm.processing}>
                                    Finalize & Lock
                                </Button>
                            ) : (
                                <Button variant="outline" onClick={handleUndoFinalize} disabled={undoFinalizeForm.processing}>
                                    Unlock Estimate
                                </Button>
                            )
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Estimate - ${estimate.title}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {showSummary && (
                        <div className={`grid grid-cols-1 gap-4 mb-6 transition-all animate-in fade-in slide-in-from-top-2 duration-300 ${stats.hasSensitiveData ? 'md:grid-cols-4' : 'md:grid-cols-1'}`}>
                            <Card className="bg-card border-border">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-xs font-medium text-muted-foreground uppercase">
                                        {stats.isBlind ? 'My Mean Hours' : 'Base Hours'}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-foreground">{stats.totalMeanHours.toFixed(1)}h</div>
                                </CardContent>
                            </Card>
                            {stats.hasSensitiveData && (
                                <>
                                    <Card className="bg-card border-border">
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Buffer ({estimate.buffer_factor}x)</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold text-foreground">{stats.bufferedHours.toFixed(1)}h</div>
                                        </CardContent>
                                    </Card>
                                    <Card className="bg-card border-border">
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Hourly Rate</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold text-foreground">${parseFloat(estimate.hourly_rate).toFixed(0)}</div>
                                        </CardContent>
                                    </Card>
                                    <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase">
                                                {stats.isBlind ? 'My Quote Estimate' : 'Total Quote'}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">${stats.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                        </CardContent>
                                    </Card>
                                </>
                            )}
                        </div>
                    )}

                    <div className={`grid grid-cols-1 gap-6 ${hasSidebarContent ? 'lg:grid-cols-4' : ''}`}>
                        <div className={hasSidebarContent ? 'lg:col-span-3 space-y-6' : 'space-y-6'}>

                    <div className="bg-card overflow-hidden shadow-sm sm:rounded-lg p-6 border border-border">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-medium">Tasks & Calculations</h3>
                            <div className="flex items-center gap-4">
                                <div 
                                    className="flex items-center gap-2 bg-secondary/30 px-3 py-1 rounded-full border border-border/50 cursor-pointer hover:bg-secondary/50 transition-colors select-none"
                                    onClick={() => setShowSummary(!showSummary)}
                                >
                                    <span className="text-[10px] font-bold uppercase text-muted-foreground whitespace-nowrap">
                                        {showSummary ? 'Hide Summary' : 'Show Summary'}
                                    </span>
                                    <Switch
                                        checked={showSummary}
                                        onCheckedChange={setShowSummary}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                </div>

                                {estimate.status === 'draft' && (isAdminOrManager || !estimate.is_blind) && (
                                    <div 
                                        className="flex items-center gap-2 bg-secondary/50 px-3 py-1 rounded-full border border-border/50 cursor-pointer hover:bg-secondary/70 transition-colors select-none"
                                        onClick={() => setIsLocalBlind(!isLocalBlind)}
                                    >
                                        <span className="text-[10px] font-bold uppercase text-muted-foreground whitespace-nowrap">
                                            {isLocalBlind ? 'Only my estimate' : 'All estimates'}
                                        </span>
                                        <Switch
                                            checked={!isLocalBlind}
                                            onCheckedChange={(checked) => setIsLocalBlind(!checked)}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                        {isLocalBlind ? <EyeOff className="h-3 w-3 text-muted-foreground" /> : <Eye className="h-3 w-3 text-primary" />}
                                    </div>
                                )}
                                {estimate.status === 'draft' && (
                                    <Dialog open={isTaskModalOpen} onOpenChange={setIsTaskModalOpen}>
                                        <DialogTrigger asChild>
                                            <Button size="sm">Add Task</Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                        <form onSubmit={submitRow}>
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
                                                <Button type="submit" disabled={rowForm.processing}>Add Task</Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                                    </Dialog>
                                )}
                            </div>
                        </div>

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="min-w-[200px]">Task</TableHead>
                                    <TableHead className="w-[220px]">Your Input</TableHead>
                                    <TableHead>Team Mean</TableHead>
                                    <TableHead>Team Confidence</TableHead>
                                    <TableHead>Team</TableHead>
                                    {estimate.status === 'draft' && <TableHead className="text-right">Actions</TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {estimate.rows.map((row, index) => (
                                    <RowItem
                                        key={row.id}
                                        row={row}
                                        estimateStatus={estimate.status}
                                        userId={auth.user.id}
                                        stats={stats.rowStats.find(s => s.id === row.id)}
                                        isBlind={stats.isBlind}
                                        onReorder={handleReorder}
                                        isFirst={index === 0}
                                        isLast={index === estimate.rows.length - 1}
                                        isAdmin={isAdminOrManager}
                                        onConfirmRow={handleConfirmRow}
                                        showAlert={showAlert}
                                        showConfirm={showConfirm}
                                    />
                                ))}
                                {estimate.rows.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={estimate.status === 'draft' ? 6 : 5} className="text-center py-12 text-muted-foreground">
                                            No tasks added yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                    </div>

                    {hasSidebarContent ? (
                        <div className="lg:col-span-1 transition-all animate-in fade-in slide-in-from-right-2 duration-300">
                            <Card className="bg-card border-border sticky top-4">
                                {selectedSimilarEstimate ? (
                                    <CardContent className="p-0">
                                        <div className="border-b border-border p-4">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setSelectedSimilarEstimate(null)}
                                                className="text-muted-foreground hover:text-foreground"
                                            >
                                                <ArrowLeft className="h-4 w-4 mr-2" />
                                                Back to List
                                            </Button>
                                        </div>
                                        <div className="p-4 space-y-4">
                                            {isLoadingSelectedEstimate ? (
                                                <div className="text-center py-8 text-muted-foreground">Loading...</div>
                                            ) : selectedEstimateData ? (
                                                <SelectedEstimateDetails estimate={selectedEstimateData} onImport={() => setIsImportModalOpen(true)} />
                                            ) : selectedEstimateError ? (
                                                <div className="text-center py-8 text-destructive text-xs">
                                                    Error: {selectedEstimateError.message || 'Failed to load estimate'}
                                                </div>
                                            ) : (
                                                <div className="text-center py-8 text-muted-foreground text-xs">No data returned</div>
                                            )}
                                        </div>
                                    </CardContent>
                                ) : (
                                    <>
                                        <div>
                                            <button
                                                className="w-full flex items-center justify-between p-4 text-left hover:bg-secondary/50 transition-colors"
                                                onClick={() => setAccordionOpen(accordionOpen === 'similar' ? null : 'similar')}
                                            >
                                                <CardTitle className="text-base font-medium">Similar Projects</CardTitle>
                                                {accordionOpen === 'similar' ? (
                                                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                                                ) : (
                                                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                )}
                                            </button>
                                        </div>
                                        <CardContent className={accordionOpen === 'similar' ? 'p-0' : 'hidden'}>
                                            <div className="p-4 space-y-3">
                                                <div className="space-y-3">
                                                    <div className="relative">
                                                        <Input
                                                            type="text"
                                                            placeholder="Search title or client..."
                                                            value={similarSearchQuery}
                                                            onChange={(e) => setSimilarSearchQuery(e.target.value)}
                                                            className="text-sm"
                                                        />
                                                        {isSimilarEstimatesLoading && (
                                                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                                <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <select
                                                        value={similarProjectTypeFilter}
                                                        onChange={(e) => setSimilarProjectTypeFilter(e.target.value)}
                                                        className="w-full text-sm bg-background border border-border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
                                                    >
                                                        <option value="">All Project Types</option>
                                                        {projectTypes?.map(pt => (
                                                            <option key={pt.id} value={pt.id}>{pt.name}</option>
                                                        ))}
                                                    </select>
                                                    <select
                                                        value=""
                                                        onChange={(e) => {
                                                            const tagId = parseInt(e.target.value);
                                                            if (tagId && !similarTagFilters.includes(tagId)) {
                                                                setSimilarTagFilters([...similarTagFilters, tagId]);
                                                            }
                                                            e.target.value = '';
                                                        }}
                                                        className="w-full text-sm bg-background border border-border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
                                                    >
                                                            <option value="">Add Tag Filter</option>
                                                            {availableTags?.map(tag => (
                                                                <option key={tag.id} value={tag.id} disabled={similarTagFilters.includes(tag.id)}>
                                                                    {tag.name} ({tag.estimates_count})
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    {similarTagFilters.length > 0 && (
                                                        <div className="flex flex-wrap gap-1">
                                                            {similarTagFilters.map(tagId => {
                                                                const tag = availableTags?.find(t => t.id === tagId);
                                                                return (
                                                                    <Badge
                                                                        key={tagId}
                                                                        variant="secondary"
                                                                        className="cursor-pointer"
                                                                        onClick={() => setSimilarTagFilters(similarTagFilters.filter(id => id !== tagId))}
                                                                    >
                                                                        {tag?.name}
                                                                        <X className="h-3 w-3 ml-1" />
                                                                    </Badge>
                                                                );
                                                            })}
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-5 text-xs px-2"
                                                                onClick={() => setSimilarTagFilters([])}
                                                            >
                                                                Clear Tags
                                                            </Button>
                                                        </div>
                                                    )}
                                                <div className="border-t border-border pt-3">
                                                    {similarEstimatesData && similarEstimatesData.length > 0 ? (
                                                        <div className="space-y-3">
                                                            {similarEstimatesData.map((similarEstimate) => (
                                                                <div
                                                                    key={similarEstimate.id}
                                                                    className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30 border border-border/50 hover:bg-secondary/50 transition-colors cursor-pointer"
                                                                    onClick={() => setSelectedSimilarEstimate(similarEstimate)}
                                                                >
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="flex items-center gap-2 mb-1">
                                                                            <span className="text-sm font-semibold text-foreground truncate">{similarEstimate.title}</span>
                                                                            <Badge variant="secondary" className="text-[10px]">
                                                                                {similarEstimate.project_type?.name || 'No Type'}
                                                                            </Badge>
                                                                        </div>
                                                                        <div className="text-xs text-muted-foreground mb-1">
                                                                            {similarEstimate.client_name}
                                                                        </div>
                                                                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                                                            <span>{similarEstimate.total_hours?.toFixed(1) || 0}h</span>
                                                                            <span>•</span>
                                                                            <span>{new Date(similarEstimate.created_at).toLocaleDateString()}</span>
                                                                            {similarEstimate.tags?.length > 0 && (
                                                                                <>
                                                                                    <span>•</span>
                                                                                    <div className="flex gap-1">
                                                                                        {similarEstimate.tags.slice(0, 3).map(tag => (
                                                                                            <Badge key={tag.id} variant="outline" className="text-[10px] px-1">
                                                                                                {tag.name}
                                                                                            </Badge>
                                                                                        ))}
                                                                                        {similarEstimate.tags.length > 3 && (
                                                                                            <span className="text-[10px] text-muted-foreground">+{similarEstimate.tags.length - 3}</span>
                                                                                        )}
                                                                                    </div>
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="text-center py-8 text-muted-foreground text-sm">
                                                            {similarSearchQuery || similarProjectTypeFilter || similarTagFilters.length > 0
                                                                ? 'No matching projects found'
                                                                : 'Use filters to search similar projects'}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>

                                        {(estimate.parent !== null || estimate.children?.length > 0) && (
                                            <>
                                                <div className="border-t border-border">
                                                    <button
                                                        className="w-full flex items-center justify-between p-4 text-left hover:bg-secondary/50 transition-colors"
                                                        onClick={() => setAccordionOpen(accordionOpen === 'version' ? null : 'version')}
                                                    >
                                                        <CardTitle className="text-base font-medium flex items-center gap-2">
                                                            <GitBranch className="h-4 w-4 text-muted-foreground" />
                                                            Version History
                                                        </CardTitle>
                                                        {accordionOpen === 'version' ? (
                                                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                                                        ) : (
                                                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                        )}
                                                    </button>
                                                </div>
                                                <CardContent className={accordionOpen === 'version' ? 'space-y-4 pt-4' : 'hidden'}>
                                                    {estimate.parent && (
                                                        <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30 border border-border/50">
                                                            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                                                                R
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="text-sm font-semibold text-foreground">Parent: {estimate.parent.title}</span>
                                                                    <Badge variant="secondary" className="text-[10px]">Rough</Badge>
                                                                </div>
                                                                <div className="text-xs text-muted-foreground mb-2">
                                                                    By {estimate.parent.user?.name} • {new Date(estimate.parent.created_at).toLocaleDateString()}
                                                                </div>
                                                                <Link
                                                                    href={route('estimates.show', estimate.parent.id)}
                                                                    className="text-xs text-primary hover:underline"
                                                                >
                                                                    View Original Estimate →
                                                                </Link>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {estimate.children?.length > 0 && (
                                                        <div>
                                                            <div className="text-xs font-semibold text-muted-foreground uppercase mb-2">
                                                                Detailed Versions ({estimate.children.length})
                                                            </div>
                                                            <div className="space-y-2">
                                                                {estimate.children.map((child) => (
                                                                    <div key={child.id} className="flex items-start gap-3 p-3 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">
                                                                        <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-bold text-blue-700 dark:text-blue-300">
                                                                            D
                                                                        </div>
                                                                        <div className="flex-1">
                                                                            <div className="flex items-center gap-2 mb-1">
                                                                                <span className="text-sm font-semibold text-foreground">{child.title}</span>
                                                                                <Badge variant="secondary" className="text-[10px]">Detailed</Badge>
                                                                                {child.status === 'finalized' && (
                                                                                    <Badge className="text-[10px]">Finalized</Badge>
                                                                                )}
                                                                            </div>
                                                                            <div className="text-xs text-muted-foreground mb-2">
                                                                                By {child.user?.name} • {new Date(child.created_at).toLocaleDateString()}
                                                                            </div>
                                                                            <Link
                                                                                href={route('estimates.show', child.id)}
                                                                                className="text-xs text-primary hover:underline"
                                                                            >
                                                                                View Detailed Estimate →
                                                                            </Link>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </>
                                        )}

                                        {isAdminOrManager && (
                                            <>
                                                <div className="border-t border-border">
                                                    <button
                                                        className="w-full flex items-center justify-between p-4 text-left hover:bg-secondary/50 transition-colors"
                                                        onClick={() => setAccordionOpen(accordionOpen === 'team' ? null : 'team')}
                                                    >
                                                        <CardTitle className="text-base font-medium flex items-center gap-2">
                                                            <Users className="h-4 w-4 text-muted-foreground" />
                                                            Team Assignments
                                                        </CardTitle>
                                                        {accordionOpen === 'team' ? (
                                                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                                                        ) : (
                                                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                        )}
                                                    </button>
                                                </div>
                                                <CardContent className={accordionOpen === 'team' ? 'space-y-4 pt-4' : 'hidden'}>
                                                    {estimate.assignedUsers && estimate.assignedUsers.length > 0 ? (
                                                        <div className="space-y-2">
                                                            {estimate.assignedUsers.map((assignedUser) => (
                                                                <div
                                                                    key={assignedUser.id}
                                                                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border/50"
                                                                >
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                                                                            {assignedUser.name.split(' ').map(n => n[0]).join('')}
                                                                        </div>
                                                                        <div>
                                                                            <div className="text-sm font-medium text-foreground">{assignedUser.name}</div>
                                                                            <div className="text-xs text-muted-foreground">{assignedUser.email}</div>
                                                                        </div>
                                                                    </div>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="text-destructive hover:text-destructive h-8 w-8 p-0"
                                                                        onClick={() => handleUnassignUser(assignedUser.id)}
                                                                    >
                                                                        <UserMinus className="h-4 w-4" />
                                                                    </Button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="text-center py-8 text-muted-foreground text-sm">
                                                            No team members assigned yet
                                                        </div>
                                                    )}
                                                    <Button
                                                        variant="default"
                                                        className="w-full text-sm"
                                                        onClick={() => setIsAssignUsersModalOpen(true)}
                                                    >
                                                        <UserPlus className="h-4 w-4 mr-2" />
                                                        Assign Team Members
                                                    </Button>
                                                </CardContent>
                                            </>
                                        )}
                                    </>
                                )}
                            </Card>
                        </div>
                    ) : null}
                    </div>
                </div>
            </div>

            <AlertModal
                show={alertModal.show}
                title={alertModal.title}
                message={alertModal.message}
                onClose={() => setAlertModal({ ...alertModal, show: false })}
            />
            <ConfirmModal
                show={confirmModal.show}
                title={confirmModal.title}
                message={confirmModal.message}
                onClose={() => setConfirmModal({ ...confirmModal, show: false })}
                onConfirm={confirmModal.onConfirm}
            />
        </AuthenticatedLayout>
    );
}

const calculateEstimateTotals = (estimate) => {
    const rows = estimate.rows || [];
    const totalHours = rows.reduce((sum, row) => {
        const inputs = row.inputs || [];
        if (inputs.length === 0) return sum;
        
        const sumHours = inputs.reduce((acc, input) => acc + (parseFloat(input.hours) || 0), 0);
        return sum + (sumHours / inputs.length);
    }, 0);

    const bufferFactor = parseFloat(estimate.buffer_factor) || 1;
    const hourlyRate = parseFloat(estimate.hourly_rate) || 0;
    const bufferedHours = totalHours * bufferFactor;
    const totalCost = bufferedHours * hourlyRate;

    return { totalHours, bufferedHours, totalCost };
};

function SelectedEstimateDetails({ estimate, onImport }) {
    const { totalHours, bufferedHours, totalCost } = calculateEstimateTotals(estimate);

    return (
        <div className="space-y-4">
            <div>
                <h3 className="text-sm font-semibold text-foreground mb-1">{estimate.title || 'Unknown'}</h3>
                <p className="text-xs text-muted-foreground">{estimate.client_name || 'Unknown'}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="bg-secondary/30 rounded-lg p-2">
                    <div className="text-[10px] font-medium text-muted-foreground uppercase">Base Hours</div>
                    <div className="text-lg font-bold text-foreground">{totalHours.toFixed(1)}h</div>
                </div>
                <div className="bg-secondary/30 rounded-lg p-2">
                    <div className="text-[10px] font-medium text-muted-foreground uppercase">Total Quote</div>
                    <div className="text-lg font-bold text-foreground">${totalCost.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</div>
                </div>
            </div>

            <div className="space-y-2">
                <div className="text-[10px] font-medium text-muted-foreground uppercase">Details</div>
                <div className="text-xs space-y-1">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Type:</span>
                        <span className="font-medium">{estimate.estimate_type === 'rough' ? 'Rough' : 'Detailed'}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Status:</span>
                        <span className="font-medium">{String(estimate.status || '').toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Tasks:</span>
                        <span className="font-medium">{estimate.rows?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Created:</span>
                        <span className="font-medium">{new Date(estimate.created_at || new Date()).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            {estimate.tags && estimate.tags.length > 0 && (
                <div className="space-y-2">
                    <div className="text-[10px] font-medium text-muted-foreground uppercase">Tags</div>
                    <div className="flex flex-wrap gap-1">
                        {estimate.tags.map(tag => (
                            <Badge key={tag.id} variant="secondary" className="text-[10px]">
                                {tag.name}
                            </Badge>
                        ))}
                    </div>
                </div>
            )}

            <Button
                variant="default"
                className="w-full text-xs"
                onClick={onImport}
            >
                <Copy className="h-3 w-3 mr-2" />
                Import Tasks
            </Button>

            <Button
                variant="outline"
                className="w-full text-xs"
                asChild
            >
                <Link href={route('estimates.show', estimate.id)}>
                    View Full Estimate →
                </Link>
            </Button>
        </div>
    );
}

function RowItem({ row, estimateStatus, userId, stats, isBlind, onReorder, isFirst, isLast, isAdmin, onConfirmRow, showAlert, showConfirm }) {
    const queryClient = useQueryClient();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const userPrevInput = row.inputs.find(i => i.user_id === userId);
    
    const { data, setData, patch, delete: destroy, processing } = useForm({
        estimate_row_id: row.id,
        hours: userPrevInput?.hours || '',
        hours_from: userPrevInput?.hours_from || '',
        hours_to: userPrevInput?.hours_to || '',
        unit: userPrevInput?.unit || 'hour',
        is_range: userPrevInput?.is_range || false,
        confidence: userPrevInput?.confidence || 4,
        title: row.title,
        description: row.description || '',
    });

    const submitInput = (updates = {}) => {
        const payload = {
            estimate_row_id: row.id,
            hours: data.hours,
            hours_from: data.hours_from,
            hours_to: data.hours_to,
            unit: data.unit,
            is_range: data.is_range,
            confidence: data.confidence,
            ...updates
        };

        if (payload.hours_from) payload.hours_from = Math.round(parseFloat(payload.hours_from) * 10) / 10;
        if (payload.hours_to) payload.hours_to = Math.round(parseFloat(payload.hours_to) * 10) / 10;

        if (!payload.is_range && (payload.hours_from === '' || payload.hours_from === null)) return;
        if (payload.is_range && (payload.hours_from === '' || payload.hours_to === '')) return;
        
        axios.post(route('inputs.store'), payload).then(() => {
            setData(prev => ({
                ...prev,
                hours_from: payload.hours_from,
                hours_to: payload.hours_to,
                ...updates
            }));
            queryClient.invalidateQueries(['estimate', row.estimate_id]);
        });
    };

    const handleRemoveEstimate = () => {
        showConfirm(
            'Remove Estimate',
            'Remove your estimate for this task?',
            () => {
                router.delete(route('inputs.destroy', row.id), {
                    preserveScroll: true,
                    onSuccess: () => {
                        setData({
                            ...data,
                            hours: '',
                            hours_from: '',
                            hours_to: '',
                            confidence: 4
                        });
                        queryClient.invalidateQueries(['estimate', row.estimate_id]);
                    }
                });
            }
        );
    };

    const handleUpdateRow = (e) => {
        e.preventDefault();
        patch(route('rows.update', row.id), {
            preserveScroll: true,
            onSuccess: () => {
                setIsEditModalOpen(false);
                queryClient.invalidateQueries(['estimate', row.estimate_id]);
            }
        });
    };

    const handleDelete = () => {
        showConfirm(
            'Delete Task',
            'Delete this task?',
            () => {
                destroy(route('rows.destroy', row.id), {
                    preserveScroll: true,
                    onSuccess: () => queryClient.invalidateQueries(['estimate', row.estimate_id])
                });
            }
        );
    };

    const isHighRisk = stats.avgConfidence <= 2 && stats.count > 0;

    return (
        <TableRow className={cn(isHighRisk && 'bg-destructive/5', row.is_suggested && 'bg-yellow-50 dark:bg-yellow-950/20')}>
            <TableCell
                className={cn(estimateStatus === 'draft' && 'cursor-pointer hover:bg-secondary/20 transition-colors')}
                onClick={() => estimateStatus === 'draft' && setIsEditModalOpen(true)}
            >
                <div className="flex items-center gap-2">
                    {row.is_suggested && (
                        <Sparkles className="h-3 w-3 text-yellow-600 dark:text-yellow-400" />
                    )}
                    <div className="font-medium text-sm text-foreground">{row.title}</div>
                </div>
                <div className="text-[11px] text-muted-foreground whitespace-pre-wrap max-w-[300px]">{row.description}</div>
                {row.is_suggested && (
                    <div className="text-[10px] text-yellow-700 dark:text-yellow-400 font-medium mt-1">
                        Suggested from similar project
                    </div>
                )}
            </TableCell>
            <TableCell>
                {estimateStatus === 'draft' ? (
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            {data.is_range ? (
                                <div className="flex items-center gap-1">
                                    <Input 
                                        className="w-12 h-8 text-xs hide-spinner p-1 text-center" 
                                        type="number" 
                                        step="0.1"
                                        placeholder="Min"
                                        value={data.hours_from}
                                        onChange={e => setData('hours_from', e.target.value)}
                                        onBlur={() => submitInput()}
                                    />
                                    <span className="text-muted-foreground text-[10px]">-</span>
                                    <Input 
                                        className="w-12 h-8 text-xs hide-spinner p-1 text-center" 
                                        type="number" 
                                        step="0.1"
                                        placeholder="Max"
                                        value={data.hours_to}
                                        onChange={e => setData('hours_to', e.target.value)}
                                        onBlur={() => submitInput()}
                                    />
                                </div>
                            ) : (
                                <Input 
                                    className="w-14 h-8 text-sm hide-spinner p-1 text-center" 
                                    type="number" 
                                    step="0.1"
                                    placeholder={data.unit === 'hour' ? 'H' : 'D'}
                                    value={data.hours_from}
                                    onChange={e => setData('hours_from', e.target.value)}
                                    onBlur={() => submitInput()}
                                />
                            )}

                            <span className="text-[10px] font-bold text-muted-foreground uppercase w-3">
                                {data.unit === 'hour' ? 'h' : 'd'}
                            </span>
                            
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-8 w-6 p-0">
                                        <ChevronDown className="h-3 w-3" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-48 p-3" align="start">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Unit</Label>
                                            <ToggleGroup 
                                                type="single" 
                                                size="sm"
                                                value={data.unit} 
                                                onValueChange={(val) => {
                                                    if (val) {
                                                        setData('unit', val);
                                                        submitInput({ unit: val });
                                                    }
                                                }}
                                                className="justify-start"
                                            >
                                                <ToggleGroupItem value="hour" className="text-[10px] h-7 px-2">Hours</ToggleGroupItem>
                                                <ToggleGroupItem value="day" className="text-[10px] h-7 px-2">Days</ToggleGroupItem>
                                            </ToggleGroup>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Mode</Label>
                                            <ToggleGroup 
                                                type="single" 
                                                size="sm"
                                                value={data.is_range ? 'range' : 'single'} 
                                                onValueChange={(val) => {
                                                    if (val) {
                                                        const isRange = val === 'range';
                                                        setData('is_range', isRange);
                                                        submitInput({ is_range: isRange });
                                                    }
                                                }}
                                                className="justify-start"
                                            >
                                                <ToggleGroupItem value="single" className="text-[10px] h-7 px-2">Single</ToggleGroupItem>
                                                <ToggleGroupItem value="range" className="text-[10px] h-7 px-2">Range</ToggleGroupItem>
                                            </ToggleGroup>
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="flex items-center gap-1">
                            <TooltipProvider>
                                {[1, 2, 3, 4, 5].map((val) => (
                                    <Tooltip key={val}>
                                        <TooltipTrigger asChild>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setData('confidence', val);
                                                    submitInput({ confidence: val });
                                                }}
                                                className={cn(
                                                    "w-2.5 h-2.5 rounded-full border transition-all",
                                                    val <= data.confidence
                                                        ? "bg-primary border-primary"
                                                        : "bg-transparent border-muted-foreground/40 hover:border-primary"
                                                )}
                                            />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p className="text-[10px] font-bold">
                                                {val === 1 && 'Very Low Confidence'}
                                                {val === 2 && 'Low Confidence'}
                                                {val === 3 && 'Medium Confidence'}
                                                {val === 4 && 'High Confidence'}
                                                {val === 5 && 'Very High Confidence'}
                                            </p>
                                        </TooltipContent>
                                    </Tooltip>
                                ))}
                            </TooltipProvider>
                        </div>
                    </div>
                ) : (
                    <div className="text-sm font-medium">
                        {userPrevInput ? (
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2">
                                    <span>
                                        {userPrevInput.is_range 
                                            ? `${parseFloat(userPrevInput.hours_from).toFixed(1)}-${parseFloat(userPrevInput.hours_to).toFixed(1)}${userPrevInput.unit === 'hour' ? 'h' : 'd'}`
                                            : `${parseFloat(userPrevInput.hours_from).toFixed(1)}${userPrevInput.unit === 'hour' ? 'h' : 'd'}`
                                        }
                                    </span>
                                    <div className="flex gap-0.5">
                                        {[1, 2, 3, 4, 5].map((val) => (
                                            <div 
                                                key={val}
                                                className={cn(
                                                    "w-1.5 h-1.5 rounded-full",
                                                    val <= userPrevInput.confidence ? "bg-primary" : "bg-muted"
                                                )}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : '-'}
                    </div>
                )}
            </TableCell>
            <TableCell>
                <div className="font-bold text-sm text-foreground">
                    {isBlind ? (
                        <span className="text-muted-foreground italic font-normal">Hidden</span>
                    ) : (
                        `${stats.mean.toFixed(1)}h`
                    )}
                </div>
            </TableCell>
            <TableCell>
                <div className="flex flex-col gap-1">
                    {isBlind ? (
                        <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((val) => (
                                <div key={val} className="w-2 h-2 rounded-full bg-muted" />
                            ))}
                        </div>
                    ) : (
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="cursor-help">
                                        <div className="flex gap-0.5">
                                            {[1, 2, 3, 4, 5].map((val) => (
                                                <div 
                                                    key={val}
                                                    className={cn(
                                                        "w-2 h-2 rounded-full",
                                                        val <= Math.round(stats.avgConfidence) 
                                                            ? (isHighRisk ? "bg-destructive" : "bg-primary") 
                                                            : "bg-muted"
                                                    )}
                                                />
                                            ))}
                                        </div>
                                        {stats.count > 0 && (
                                            <span className={cn("text-[9px] font-bold uppercase", isHighRisk ? "text-destructive" : "text-muted-foreground")}>
                                                {isHighRisk ? "High Risk" : "Stable"}
                                            </span>
                                        )}
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="text-[10px] font-bold">Team Confidence: {stats.avgConfidence.toFixed(1)} / 5</p>
                                    <p className="text-[10px] text-muted-foreground">Based on {stats.totalActualCount} response(s)</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    )}
                </div>
            </TableCell>
            <TableCell>
                <TooltipProvider>
                    <div className="flex -space-x-1.5 overflow-hidden">
                        {row.inputs.map(input => (
                            <Tooltip key={input.id}>
                                <TooltipTrigger asChild>
                                    <div 
                                        className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-secondary border-2 border-background text-[10px] font-bold text-secondary-foreground cursor-help"
                                    >
                                        {input.user.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="text-xs font-bold">{input.user.name}</p>
                                    {(isBlind && input.user_id !== userId) || input.hours === undefined ? (
                                        <p className="text-[10px] italic text-muted-foreground">Hidden (Privacy mode active)</p>
                                    ) : (
                                        <div className="text-[10px]">
                                            <p>
                                                {input.is_range 
                                                    ? `${parseFloat(input.hours_from).toFixed(1)}-${parseFloat(input.hours_to).toFixed(1)}${input.unit === 'hour' ? 'h' : 'd'}`
                                                    : `${parseFloat(input.hours_from).toFixed(1)}${input.unit === 'hour' ? 'h' : 'd'}`
                                                }
                                            </p>
                                            <p className="text-muted-foreground">({input.confidence}/5 confidence)</p>
                                        </div>
                                    )}
                                </TooltipContent>
                            </Tooltip>
                        ))}
                        {row.inputs.length === 0 && <span className="text-muted-foreground text-xs">-</span>}
                    </div>
                </TooltipProvider>
            </TableCell>
            {estimateStatus === 'draft' && (
                <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                        <div className="flex items-center gap-0.5 border rounded-md mr-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => onReorder(row.id, 'up')}
                                disabled={isFirst}
                            >
                                <ArrowUp className="h-3 w-3" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 border-l"
                                onClick={() => onReorder(row.id, 'down')}
                                disabled={isLast}
                            >
                                <ArrowDown className="h-3 w-3" />
                            </Button>
                        </div>
                        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <Pencil className="h-4 w-4" />
                                    <span className="sr-only">Edit</span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <form onSubmit={handleUpdateRow}>
                                    <DialogHeader>
                                        <DialogTitle>Edit Task</DialogTitle>
                                        <DialogDescription>Update the task details.</DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor={`edit-title-${row.id}`}>Task Title</Label>
                                            <Input
                                                id={`edit-title-${row.id}`}
                                                value={data.title}
                                                onChange={(e) => setData('title', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor={`edit-desc-${row.id}`}>Description (Optional)</Label>
                                            <Textarea
                                                id={`edit-desc-${row.id}`}
                                                value={data.description}
                                                onChange={(e) => setData('description', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit" disabled={processing}>Save Changes</Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-destructive hover:text-destructive h-8 w-8 p-0"
                            onClick={handleDelete}
                        >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Remove</span>
                        </Button>
                        {userPrevInput && (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
                                            onClick={handleRemoveEstimate}
                                        >
                                            <RotateCcw className="h-4 w-4" />
                                            <span className="sr-only">Clear my estimate</span>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Clear my estimate</TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        )}
                        {row.is_suggested && onConfirmRow && (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-yellow-700 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300 h-8 w-8 p-0"
                                            onClick={() => onConfirmRow(row.id)}
                                        >
                                            <Check className="h-4 w-4" />
                                            <span className="sr-only">Confirm</span>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Confirm suggested task</TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        )}
                    </div>
                </TableCell>
            )}
        </TableRow>
    );
}

function ImportRowsModal({ estimate, sourceEstimate, isOpen, onClose, onImport, selectedRows, onToggleRow }) {
    const allRows = sourceEstimate?.rows || [];
    const selectAll = allRows.length > 0 && selectedRows.length === allRows.length;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
                <DialogHeader>
                    <DialogTitle>Import Tasks from {sourceEstimate?.title}</DialogTitle>
                    <DialogDescription>
                        Select tasks you want to import from this similar project.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto py-4 space-y-2">
                    <div className="flex items-center gap-2 mb-4 pb-2 border-b">
                        <input
                            type="checkbox"
                            id="select-all"
                            checked={selectAll}
                            onChange={() => onToggleRow(null)}
                            className="rounded border-gray-300"
                        />
                        <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                            Select All ({allRows.length} tasks)
                        </label>
                    </div>
                    {allRows.map(row => (
                        <div
                            key={row.id}
                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                selectedRows.includes(row.id)
                                    ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800'
                                    : 'bg-secondary/20 border-border hover:bg-secondary/30'
                            }`}
                            onClick={() => onToggleRow(row.id)}
                        >
                            <input
                                type="checkbox"
                                checked={selectedRows.includes(row.id)}
                                onChange={() => onToggleRow(row.id)}
                                className="mt-0.5 rounded border-gray-300"
                            />
                            <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm text-foreground truncate">{row.title}</div>
                                {row.description && (
                                    <div className="text-xs text-muted-foreground line-clamp-2 mt-1">
                                        {row.description}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {allRows.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground text-sm">
                            No tasks available to import.
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button
                        onClick={onImport}
                        disabled={selectedRows.length === 0}
                    >
                        Import {selectedRows.length} Task{selectedRows.length !== 1 ? 's' : ''}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function AssignUsersModal({ isOpen, onClose, onAssign, users, assignedUsers, currentUserId, selectedUsers, setSelectedUsers }) {
    const handleToggleUser = (userId) => {
        setSelectedUsers(prev => {
            if (prev.includes(userId)) {
                return prev.filter(id => id !== userId);
            } else {
                return [...prev, userId];
            }
        });
    };

    const assignedUserIds = assignedUsers?.map(u => u.id) || [];

    const availableUsers = users?.filter(user => 
        !assignedUserIds.includes(user.id) && user.id !== currentUserId
    ) || [];

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md max-h-[80vh] overflow-hidden flex flex-col">
                <DialogHeader>
                    <DialogTitle>Assign Team Members</DialogTitle>
                    <DialogDescription>
                        Select team members to assign to this estimate.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto py-4 space-y-2">
                    {availableUsers.map(user => (
                        <div
                            key={user.id}
                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                selectedUsers.includes(user.id)
                                    ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800'
                                    : 'bg-secondary/20 border-border hover:bg-secondary/30'
                            }`}
                            onClick={() => handleToggleUser(user.id)}
                        >
                            <input
                                type="checkbox"
                                checked={selectedUsers.includes(user.id)}
                                onChange={() => handleToggleUser(user.id)}
                                className="mt-0.5 rounded border-gray-300"
                            />
                            <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm text-foreground">{user.name}</div>
                                <div className="text-xs text-muted-foreground">{user.email}</div>
                            </div>
                        </div>
                    ))}
                    {availableUsers.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground text-sm">
                            No additional users available to assign.
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button
                        onClick={onAssign}
                        disabled={selectedUsers.length === 0}
                    >
                        Assign {selectedUsers.length} Member{selectedUsers.length !== 1 ? 's' : ''}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
