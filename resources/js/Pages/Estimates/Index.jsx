import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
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
import { useState, useCallback } from 'react';
import { Trash2, Archive, Filter, X } from 'lucide-react';
import { router } from '@inertiajs/react';
import ClientAutocomplete from '@/components/ClientAutocomplete';
import ConfirmModal from '@/Components/ConfirmModal';

export default function Index({ auth, estimates, projectTypes, tags, isAdmin, filters }) {
    const isCurrentUserAdminOrManager = auth.user.isAdmin || auth.user.isManager;
    const [open, setOpen] = useState(false);
    const [confirmModal, setConfirmModal] = useState({
        show: false,
        title: '',
        message: '',
        onConfirm: null,
    });
    const isAdminOrManager = isAdmin || auth.user.isManager;

    const showConfirm = useCallback((title, message, onConfirm) => {
        setConfirmModal({ show: true, title, message, onConfirm });
    }, []);

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        client_name: '',
        estimate_type: 'detailed',
        project_type_id: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('estimates.store'), {
            onSuccess: () => {
                setOpen(false);
                reset();
            },
        });
    };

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
                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button>Create Estimate</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <form onSubmit={submit}>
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
                                                <div className="text-sm text-red-500">
                                                    {errors.title}
                                                </div>
                                            )}
                                        </div>
                                        <ClientAutocomplete
                                            value={data.client_name}
                                            onChange={(val) => setData('client_name', val)}
                                            placeholder="e.g., Acme Corp"
                                        />
                                        {errors.client_name && (
                                            <div className="text-sm text-red-500">
                                                {errors.client_name}
                                            </div>
                                        )}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="grid gap-2">
                                                <Label>Estimate Type</Label>
                                                <Select
                                                    value={data.estimate_type}
                                                    onValueChange={(val) =>
                                                        setData('estimate_type', val)
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="rough">
                                                            Rough Estimate
                                                        </SelectItem>
                                                        <SelectItem value="detailed">
                                                            Detailed Estimate
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            {projectTypes && projectTypes.length > 0 && (
                                                <div className="grid gap-2">
                                                    <Label>Project Type</Label>
                                                    <Select
                                                        value={data.project_type_id}
                                                        onValueChange={(val) =>
                                                            setData('project_type_id', val)
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select type..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {projectTypes.map((type) => (
                                                                <SelectItem
                                                                    key={type.id}
                                                                    value={String(type.id)}
                                                                >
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
                    </div>
                    {tags && tags.length > 0 && (
                        <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-muted-foreground" />
                            <Select
                                value={filters?.tag_id}
                                onValueChange={(val) => {
                                    const newFilters = { ...filters };
                                    if (val) {
                                        newFilters.tag_id = val;
                                    } else {
                                        delete newFilters.tag_id;
                                    }
                                    router.get(route('estimates.index'), newFilters, {
                                        preserveState: true,
                                    });
                                }}
                            >
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder="Filter by tag..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {tags?.map((tag) => (
                                        <SelectItem key={tag.id} value={String(tag.id)}>
                                            {tag.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {filters?.tag_id && (
                                <button
                                    onClick={() => {
                                        const newFilters = { ...filters };
                                        delete newFilters.tag_id;
                                        router.get(route('estimates.index'), newFilters, {
                                            preserveState: true,
                                        });
                                    }}
                                    className="text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    )}
                    {projectTypes && projectTypes.length > 0 && (
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Project:</span>
                            <Select
                                value={filters?.project_type_id}
                                onValueChange={(val) => {
                                    const newFilters = { ...filters };
                                    if (val) {
                                        newFilters.project_type_id = val;
                                    } else {
                                        delete newFilters.project_type_id;
                                    }
                                    router.get(route('estimates.index'), newFilters, {
                                        preserveState: true,
                                    });
                                }}
                            >
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder="All types..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {projectTypes.map((type) => (
                                        <SelectItem key={type.id} value={String(type.id)}>
                                            {type.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {filters?.project_type_id && (
                                <button
                                    onClick={() => {
                                        const newFilters = { ...filters };
                                        delete newFilters.project_type_id;
                                        router.get(route('estimates.index'), newFilters, {
                                            preserveState: true,
                                        });
                                    }}
                                    className="text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    )}
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">View:</span>
                        <button
                            onClick={() => {
                                const newFilters = { ...filters };
                                if (filters?.assigned_to_me === 'true') {
                                    delete newFilters.assigned_to_me;
                                } else {
                                    newFilters.assigned_to_me = 'true';
                                }
                                router.get(route('estimates.index'), newFilters, {
                                    preserveState: true,
                                });
                            }}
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
                </div>
            }
        >
            <Head title="Estimates" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden border border-border bg-card p-6 shadow-sm sm:rounded-lg">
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
                                {estimates.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={9}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No estimates found. Create your first one!
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    estimates.map((estimate) => (
                                        <TableRow key={estimate.id}>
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
                                                <Badge
                                                    variant={
                                                        estimate.estimate_type === 'rough'
                                                            ? 'outline'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {estimate.estimate_type === 'rough'
                                                        ? 'Rough'
                                                        : 'Detailed'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {estimate.project_type?.name || '-'}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1">
                                                    {estimate.tags?.map((tag) => (
                                                        <Badge
                                                            key={tag.id}
                                                            variant="outline"
                                                            className="text-[10px]"
                                                        >
                                                            {tag.name}
                                                        </Badge>
                                                    ))}
                                                    {(!estimate.tags ||
                                                        estimate.tags.length === 0) && (
                                                        <span className="text-xs text-muted-foreground">
                                                            -
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        estimate.status === 'finalized'
                                                            ? 'default'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {estimate.status.toUpperCase()}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {new Date(estimate.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button variant="outline" size="sm" asChild>
                                                        <Link
                                                            href={route('estimates.show', estimate)}
                                                        >
                                                            View
                                                        </Link>
                                                    </Button>
                                                    {estimate.permissions?.canDelete && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="text-destructive hover:text-destructive"
                                                            onClick={() => deleteEstimate(estimate)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>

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
