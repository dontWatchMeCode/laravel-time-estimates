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

/**
 * @typedef {Object} Estimate
 * @property {number} id
 * @property {string} title
 * @property {string} [archived_at]
 * @property {number} [estimates_count]
 * @property {string} [client_name]
 * @property {{name: string}} [user]
 * @property {string} status
 * @property {string} [deleted_at]
 */

/**
 * @typedef {Object} ArchivedProps
 * @property {{
 *   user: {
 *     id: number;
 *     name: string;
 *     email: string;
 *     email_verified_at: string | null;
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
 * @property {Estimate[]} estimates
 */

/**
 * @typedef {Object} ShowConfirmParams
 * @property {string} title
 * @property {string} message
 * @property {() => void} onConfirm
 */

/**
 * @param {ArchivedProps} props
 */
export default function Archived({ auth, estimates }) {
    const [confirmModal, setConfirmModal] = useState({
        show: false,
        title: '',
        message: '',
        onConfirm: /** @type {() => void} */ (() => {}),
    });

    /**
     * @param {ShowConfirmParams} params
     */
    const showConfirm = useCallback((/** @type {ShowConfirmParams} */ params) => {
        setConfirmModal({
            show: true,
            title: params.title,
            message: params.message,
            onConfirm: params.onConfirm,
        });
    }, []);

    /**
     * @param {Estimate} estimate
     */
    const restoreEstimate = (estimate) => {
        showConfirm({
            title: 'Restore Estimate',
            message: `Restore ${estimate.title}?`,
            onConfirm: () => {
                router.post(route('estimates.restore', estimate.id));
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href={route('estimates.index')}
                            className="rounded-full p-2 transition-colors hover:bg-secondary"
                        >
                            <ArrowLeft className="h-5 w-5" />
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
                    <div className="overflow-hidden border border-border bg-card p-6 shadow-sm sm:rounded-lg">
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
                                        <TableCell
                                            colSpan={6}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No archived estimates found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    estimates.map((estimate) => (
                                        <TableRow key={estimate.id}>
                                            <TableCell className="font-medium text-foreground">
                                                {estimate.title}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {estimate.client_name}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {estimate.user?.name}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="secondary" className="">
                                                    {estimate.status?.toUpperCase() || ''}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {estimate.deleted_at
                                                    ? new Date(
                                                          estimate.deleted_at
                                                      ).toLocaleDateString()
                                                    : ''}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => restoreEstimate(estimate)}
                                                    className="flex items-center gap-1"
                                                >
                                                    <RotateCcw className="h-3 w-3" />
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
