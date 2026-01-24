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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState, useCallback } from 'react';
import { Trash2, Archive, Filter, X } from 'lucide-react';
import { router } from '@inertiajs/react';
import ClientAutocomplete from '@/components/ClientAutocomplete';
import ConfirmModal from '@/Components/ConfirmModal';

export default function Index({ auth, estimates, projectTypes, tags, isAdmin, filters }) {
    const [open, setOpen] = useState(false);
    const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', onConfirm: null });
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
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <h2 className="text-xl font-semibold leading-tight text-foreground">
                                Estimates
                            </h2>
                            {isAdminOrManager && (
                                <Link
                                    href={route('estimates.archived')}
                                    className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors"
                                >
                                    <Archive className="w-4 h-4 mr-1" />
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
                                         {errors.title && <div className="text-red-500 text-sm">{errors.title}</div>}
                                     </div>
                                     <ClientAutocomplete
                                         value={data.client_name}
                                         onChange={(val) => setData('client_name', val)}
                                         placeholder="e.g., Acme Corp"
                                     />
                                     {errors.client_name && <div className="text-red-500 text-sm">{errors.client_name}</div>}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label>Estimate Type</Label>
                                            <Select value={data.estimate_type} onValueChange={(val) => setData('estimate_type', val)}>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="rough">Rough Estimate</SelectItem>
                                                    <SelectItem value="detailed">Detailed Estimate</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="grid gap-2">
                                            <Label>Project Type</Label>
                                            <Select value={data.project_type_id} onValueChange={(val) => setData('project_type_id', val)}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select type..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {projectTypes?.map((type) => (
                                                        <SelectItem key={type.id} value={String(type.id)}>{type.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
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
                        <Filter className="w-4 h-4 text-muted-foreground" />
                        <Select
                            value={filters?.tag_id}
                            onValueChange={(val) => {
                                const newFilters = { ...filters };
                                if (val) {
                                    newFilters.tag_id = val;
                                } else {
                                    delete newFilters.tag_id;
                                }
                                router.get(route('estimates.index'), newFilters, { preserveState: true });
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
                                    router.get(route('estimates.index'), newFilters, { preserveState: true });
                                }}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                )}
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
                                router.get(route('estimates.index'), newFilters, { preserveState: true });
                            }}
                        >
                            <SelectTrigger className="w-[200px]">
                                <SelectValue placeholder="All types..." />
                            </SelectTrigger>
                            <SelectContent>
                                {projectTypes?.map((type) => (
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
                                    router.get(route('estimates.index'), newFilters, { preserveState: true });
                                }}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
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
                                router.get(route('estimates.index'), newFilters, { preserveState: true });
                            }}
                            className={
                                'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm border transition-colors ' +
                                (filters?.assigned_to_me === 'true'
                                    ? 'bg-primary text-primary-foreground border-primary'
                                    : 'bg-secondary/30 border-border hover:bg-secondary/50 text-muted-foreground')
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
                    <div className="bg-card overflow-hidden shadow-sm sm:rounded-lg p-6 border border-border">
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
                                        <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                                            No estimates found. Create your first one!
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    estimates.map((estimate) => (
                                        <TableRow key={estimate.id}>
                                            <TableCell className="font-medium">
                                                <Link href={route('estimates.show', estimate)} className="hover:underline text-primary">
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
                                                <div className="flex gap-1 flex-wrap">
                                                    {estimate.tags?.map((tag) => (
                                                        <Badge key={tag.id} variant="outline" className="text-[10px]">
                                                            {tag.name}
                                                        </Badge>
                                                    ))}
                                                    {(!estimate.tags || estimate.tags.length === 0) && <span className="text-muted-foreground text-xs">-</span>}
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
                                                    {(isAdminOrManager || estimate.user_id === auth.user.id) && (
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
