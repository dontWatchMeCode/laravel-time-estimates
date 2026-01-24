import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { RotateCcw, ArrowLeft } from 'lucide-react';
import { useState, useCallback } from 'react';
import ConfirmModal from '@/Components/ConfirmModal';

export default function Archived({ auth, estimates }) {
    const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', onConfirm: null });

    const showConfirm = useCallback((title, message, onConfirm) => {
        setConfirmModal({ show: true, title, message, onConfirm });
    }, []);

    const restoreEstimate = (estimate) => {
        showConfirm(
            'Restore Estimate',
            `Restore ${estimate.title}?`,
            () => {
                router.post(route('estimates.restore', estimate.id));
            }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link 
                            href={route('estimates.index')}
                            className="p-2 hover:bg-secondary rounded-full transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-foreground">
                            Archived Estimates
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Archived Estimates" />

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
                                    <TableHead>Deleted At</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {estimates.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No archived estimates found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    estimates.map((estimate) => (
                                        <TableRow key={estimate.id}>
                                            <TableCell className="font-medium text-foreground">
                                                {estimate.title}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">{estimate.client_name}</TableCell>
                                            <TableCell className="text-muted-foreground">{estimate.user.name}</TableCell>
                                            <TableCell>
                                                <Badge variant="secondary">
                                                    {estimate.status.toUpperCase()}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {new Date(estimate.deleted_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button 
                                                    variant="outline" 
                                                    size="sm" 
                                                    onClick={() => restoreEstimate(estimate)}
                                                    className="flex items-center gap-1"
                                                >
                                                    <RotateCcw className="w-3 h-3" />
                                                    Restore
                                                </Button>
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
