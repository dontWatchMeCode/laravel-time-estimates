// External imports
import { useState, useCallback, useMemo } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';

// Layout
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

// Hooks
import { useConfirmModal } from '@/hooks/useConfirmModal';

// UI Components
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

// Icons
import { Trash2, Archive, Filter, X } from 'lucide-react';

// Components
import ConfirmModal from '@/Components/ConfirmModal';

/**
 * @typedef {Object} FilterOption
 * @property {number} id
 * @property {string} name
 */

/**
 * @typedef {import('@/types').Estimate} Estimate
 * @typedef {import('@/types').ProjectType} ProjectType
 * @typedef {import('@/types').Tag} Tag
 */

/**
 * @typedef {Object} IndexPageProps
 * @property {{ user: { isManager: boolean } }} auth
 * @property {Estimate[]} estimates
 * @property {ProjectType[]} projectTypes
 * @property {Tag[]} tags
 * @property {boolean} isAdmin
 * @property {{ search?: string; project_type?: string; tag?: string; archived?: string; project_type_id?: string; tag_id?: string; assigned_to_me?: string }} filters
 */

/**
 * @param {IndexPageProps} props
 */
export default function Index({ auth, estimates, projectTypes, tags, isAdmin, filters }) {
    const isAdminOrManager = isAdmin || auth.user.isManager;
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const { confirmModal, showConfirm, closeConfirm } = useConfirmModal();

    /**
     * @typedef {Object} FormData
     * @property {string} title
     * @property {string} client_name
     * @property {string} estimate_type
     * @property {string} project_type_id
     */
    const { data, setData, post, processing, errors, reset } =
        /** @type {{ data: FormData, setData: (key: string, value: string) => void, post: (url: string, options?: object) => void, processing: boolean, errors: Record<string, string>, reset: () => void }} */ (
            useForm({
                title: '',
                client_name: '',
                estimate_type: 'detailed',
                project_type_id: '',
            })
        );

    /**
     * @param {import('react').FormEvent<HTMLFormElement>} e
     */
    const submit = (e) => {
        e.preventDefault();
        post(route('estimates.store'), {
            onSuccess: () => {
                setIsCreateModalOpen(false);
                reset();
            },
        });
    };

    /**
     * @param {{ id: number; title: string }} estimate
     */
    const deleteEstimate = (estimate) => {
        showConfirm(
            'Delete Estimate',
            `Are you sure you want to delete ${estimate.title}? It will be moved to the archive.`,
            () => {
                router.delete(route('estimates.destroy', estimate.id));
            }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <EstimatesHeader
                    isAdminOrManager={isAdminOrManager}
                    isCreateModalOpen={isCreateModalOpen}
                    setIsCreateModalOpen={setIsCreateModalOpen}
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={submit}
                    projectTypes={projectTypes}
                    tags={tags}
                    filters={filters}
                />
            }
        >
            <Head title="Estimates" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden border border-border bg-card p-6 shadow-sm sm:rounded-lg">
                        <EstimatesTable estimates={estimates} onDelete={deleteEstimate} />
                    </div>
                </div>
            </div>

            <ConfirmModal
                show={confirmModal.show}
                title={confirmModal.title}
                message={confirmModal.message}
                onClose={closeConfirm || undefined}
                onConfirm={confirmModal.onConfirm || undefined}
            />
        </AuthenticatedLayout>
    );
}

/**
 * @typedef {Object} FormData
 * @property {string} title
 * @property {string} client_name
 * @property {string} estimate_type
 * @property {string} project_type_id
 */

/**
 * @typedef {Object} EstimatesHeaderProps
 * @property {boolean} isAdminOrManager
 * @property {boolean} isCreateModalOpen
 * @property {(open: boolean) => void} setIsCreateModalOpen
 * @property {FormData} data
 * @property {(key: string, value: string) => void} setData
 * @property {Record<string, string>} errors
 * @property {boolean} processing
 * @property {(e: import('react').FormEvent<HTMLFormElement>) => void} onSubmit
 * @property {ProjectType[]} projectTypes
 * @property {Tag[]} tags
 * @property {{ search?: string; project_type?: string; tag?: string; archived?: string; project_type_id?: string; tag_id?: string; assigned_to_me?: string }} filters
 */

/**
 * Page header with filters and create button.
 * @param {EstimatesHeaderProps} props
 */
function EstimatesHeader({
    isAdminOrManager,
    isCreateModalOpen,
    setIsCreateModalOpen,
    data,
    setData,
    errors,
    processing,
    onSubmit,
    projectTypes,
    tags,
    filters,
}) {
    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-foreground">
                        Estimates
                    </h2>
                    {isAdminOrManager && (
                        <Link
                            href={route('estimates.archived')}
                            className="flex items-center text-sm text-muted-foreground transition-colors hover:text-primary"
                        >
                            <Archive className="mr-1 h-4 w-4" />
                            Archive
                        </Link>
                    )}
                </div>
                <CreateEstimateDialog
                    isOpen={isCreateModalOpen}
                    setIsOpen={setIsCreateModalOpen}
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={onSubmit}
                    projectTypes={projectTypes}
                />
            </div>

            <FiltersSection tags={tags} projectTypes={projectTypes} filters={filters} />
        </div>
    );
}

/**
 * @typedef {Object} CreateEstimateDialogProps
 * @property {boolean} isOpen
 * @property {(open: boolean) => void} setIsOpen
 * @property {FormData} data
 * @property {(key: string, value: string) => void} setData
 * @property {Record<string, string>} errors
 * @property {boolean} processing
 * @property {(e: import('react').FormEvent<HTMLFormElement>) => void} onSubmit
 * @property {ProjectType[]} projectTypes
 */

/**
 * Create estimate dialog.
 * @param {CreateEstimateDialogProps} props
 */
function CreateEstimateDialog({
    isOpen,
    setIsOpen,
    data,
    setData,
    errors,
    processing,
    onSubmit,
    projectTypes,
}) {
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button>Create Estimate</Button>
            </DialogTrigger>
            <DialogContent>
                <form onSubmit={onSubmit}>
                    <DialogHeader>
                        <DialogTitle>Create New Estimate</DialogTitle>
                        <DialogDescription>
                            Start a new collaborative time estimate.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="title">Project Title</Label>
                            <Input
                                id="title"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="e.g., Q1 Website Refactor"
                            />
                            {errors.title && (
                                <div className="text-sm text-red-500">{errors.title}</div>
                            )}
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="client_name">Client Name</Label>
                            <Input
                                id="client_name"
                                value={data.client_name}
                                onChange={(e) => setData('client_name', e.target.value)}
                                placeholder="e.g., Acme Corp"
                                autoComplete="off"
                            />
                        </div>
                        {errors.client_name && (
                            <div className="text-sm text-red-500">{errors.client_name}</div>
                        )}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label>Estimate Type</Label>
                                <Select
                                    value={data.estimate_type}
                                    onValueChange={(val) => setData('estimate_type', val)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="rough">Rough Estimate</SelectItem>
                                        <SelectItem value="detailed">Detailed Estimate</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {projectTypes && projectTypes.length > 0 && (
                                <div className="grid gap-2">
                                    <Label>Project Type</Label>
                                    <Select
                                        value={data.project_type_id}
                                        onValueChange={(val) => setData('project_type_id', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select type..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {projectTypes.map((type) => (
                                                <SelectItem key={type.id} value={String(type.id)}>
                                                    {type.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={processing}>
                            Create Draft
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/**
 * @typedef {Object} FiltersSectionProps
 * @property {Tag[]} tags
 * @property {ProjectType[]} projectTypes
 * @property {{ search?: string; project_type?: string; tag?: string; archived?: string; project_type_id?: string; tag_id?: string; assigned_to_me?: string }} filters
 */

/**
 * Filters section.
 * @param {FiltersSectionProps} props
 */
function FiltersSection({ tags, projectTypes, filters }) {
    const updateFilter = useCallback(
        /**
         * @param {string} key
         * @param {string} value
         */
        (key, value) => {
            const newFilters = /** @type {{ [key: string]: string }} */ ({ ...filters });
            if (value) {
                newFilters[key] = value;
            } else {
                delete newFilters[key];
            }
            router.get(route('estimates.index'), newFilters, { preserveState: true });
        },
        [filters]
    );

    const clearFilter = useCallback(
        /**
         * @param {string} key
         */
        (key) => {
            const newFilters = /** @type {{ [key: string]: string }} */ ({ ...filters });
            delete newFilters[key];
            router.get(route('estimates.index'), newFilters, { preserveState: true });
        },
        [filters]
    );

    const toggleAssignedToMe = useCallback(() => {
        const newFilters = { ...filters };
        if (filters?.assigned_to_me === 'true') {
            delete newFilters.assigned_to_me;
        } else {
            newFilters.assigned_to_me = 'true';
        }
        router.get(route('estimates.index'), newFilters, { preserveState: true });
    }, [filters]);

    return (
        <>
            {tags && tags.length > 0 && (
                <FilterRow
                    icon={<Filter className="h-4 w-4 text-muted-foreground" />}
                    value={filters?.tag_id ?? ''}
                    onChange={(val) => updateFilter('tag_id', val)}
                    onClear={() => clearFilter('tag_id')}
                    placeholder="Filter by tag..."
                    options={tags}
                />
            )}
            {projectTypes && projectTypes.length > 0 && (
                <FilterRow
                    label="Project:"
                    value={filters?.project_type_id ?? ''}
                    onChange={(val) => updateFilter('project_type_id', val)}
                    onClear={() => clearFilter('project_type_id')}
                    placeholder="All types..."
                    options={projectTypes}
                />
            )}
            <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">View:</span>
                <button
                    onClick={toggleAssignedToMe}
                    className={
                        'flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors ' +
                        (filters?.assigned_to_me === 'true'
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary/50')
                    }
                >
                    My Assignments
                </button>
            </div>
        </>
    );
}

/**
 * @typedef {Object} FilterRowProps
 * @property {import('react').ReactNode} [icon]
 * @property {string} [label]
 * @property {string | undefined} value
 * @property {(val: string) => void} onChange
 * @property {() => void} onClear
 * @property {string} placeholder
 * @property {Array<{ id: number; name: string; }>} options
 */

/**
 * Single filter row with select and clear button.
 * @param {FilterRowProps} props
 */
function FilterRow({ icon, label, value, onChange, onClear, placeholder, options }) {
    return (
        <div className="flex items-center gap-2">
            {icon}
            {label && <span className="text-sm text-muted-foreground">{label}</span>}
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {options?.map((option) => (
                        <SelectItem key={option.id} value={String(option.id)}>
                            {option.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {value && (
                <button
                    onClick={onClear}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                >
                    <X className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}

/**
 * @typedef {Object} EstimatesTableProps
 * @property {Estimate[]} estimates
 * @property {(estimate: Estimate) => void} onDelete
 */

/**
 * Estimates table.
 * @param {EstimatesTableProps} props
 */
function EstimatesTable({ estimates, onDelete }) {
    if (estimates.length === 0) {
        return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Project</TableHead>
                        <TableHead>Tags</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                            No estimates found. Create your first one!
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        );
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Tags</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {estimates.map((estimate) => (
                    <EstimateRow key={estimate.id} estimate={estimate} onDelete={onDelete} />
                ))}
            </TableBody>
        </Table>
    );
}

/**
 * @typedef {Object} EstimateRowProps
 * @property {any} estimate
 * @property {(estimate: Estimate) => void} onDelete
 */

/**
 * Single estimate row.
 * @param {EstimateRowProps} props
 */
function EstimateRow({ estimate, onDelete }) {
    return (
        <TableRow>
            <TableCell className="font-medium">
                <Link
                    href={route('estimates.show', estimate)}
                    className="text-primary hover:underline"
                >
                    {estimate.title}
                </Link>
            </TableCell>
            <TableCell>{estimate.client_name}</TableCell>
            <TableCell>
                <Badge variant={estimate.estimate_type === 'rough' ? 'outline' : 'secondary'}>
                    {estimate.estimate_type === 'rough' ? 'Rough' : 'Detailed'}
                </Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">
                {estimate.project_type?.name || '-'}
            </TableCell>
            <TableCell>
                <div className="flex flex-wrap gap-1">
                    {estimate.tags?.map(
                        /**
                         * @param {{ id: number; name: string }} tag
                         */
                        (tag) => (
                            <Badge key={tag.id} variant="outline" className="text-[10px]">
                                {tag.name}
                            </Badge>
                        )
                    )}
                    {(!estimate.tags || estimate.tags.length === 0) && (
                        <span className="text-xs text-muted-foreground">-</span>
                    )}
                </div>
            </TableCell>
            <TableCell>
                <Badge variant={estimate.status === 'finalized' ? 'default' : 'secondary'}>
                    {estimate.status.toUpperCase()}
                </Badge>
            </TableCell>
            <TableCell>{new Date(estimate.created_at).toLocaleDateString()}</TableCell>
            <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={route('estimates.show', estimate)}>View</Link>
                    </Button>
                    {estimate.permissions?.canDelete && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => onDelete(estimate)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </TableCell>
        </TableRow>
    );
}
