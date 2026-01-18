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
import { useState } from 'react';
import { Trash2, Archive } from 'lucide-react';
import { router } from '@inertiajs/react';

export default function Index({ auth, estimates, isAdmin }) {
    const [open, setOpen] = useState(false);
    const isAdminOrManager = isAdmin || auth.user.isManager;

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        client_name: '',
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
        if (confirm(`Are you sure you want to delete ${estimate.title}? It will be moved to the archive.`)) {
            router.delete(route('estimates.destroy', estimate.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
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
                                    <div className="grid gap-2">
                                        <Label htmlFor="client">Client Name</Label>
                                        <Input
                                            id="client"
                                            value={data.client_name}
                                            onChange={(e) => setData('client_name', e.target.value)}
                                            placeholder="e.g., Acme Corp"
                                        />
                                        {errors.client_name && <div className="text-red-500 text-sm">{errors.client_name}</div>}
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
                                    <TableHead>Created By</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Created At</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {estimates.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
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
                                            <TableCell>{estimate.user.name}</TableCell>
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
        </AuthenticatedLayout>
    );
}
