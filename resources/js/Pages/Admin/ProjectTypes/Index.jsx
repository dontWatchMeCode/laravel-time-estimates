import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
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
import { useState, useCallback } from 'react';
import { Trash2, FolderPlus, Folder, Edit } from 'lucide-react';
import AlertModal from '@/Components/AlertModal';
import ConfirmModal from '@/Components/ConfirmModal';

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
 * @property {Array<{
 *   id: number;
 *   name: string;
 *   estimates_count: number;
 * }>} projectTypes
 */

/**
 * @param {Props} props
 */
export default function Index({ auth, projectTypes }) {
    const [open, setOpen] = useState(false);
    /** @type {[{ id: number; name: string; estimates_count: number; } | null, import('react').Dispatch<import('react').SetStateAction<{ id: number; name: string; estimates_count: number; } | null>>]} */
    const [editingType, setEditingType] = useState(
        /** @type {{ id: number; name: string; estimates_count: number; } | null} */ (null)
    );
    const [alertModal, setAlertModal] = useState({ show: false, title: '', message: '' });
    const [confirmModal, setConfirmModal] = useState({
        show: false,
        title: '',
        message: '',
        onConfirm: /** @type {() => void} */ (() => {}),
    });
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
    });

    /**
     * @typedef {Object} ShowAlertParams
     * @property {string} title
     * @property {string} message
     */

    /**
     * @typedef {Object} ShowConfirmParams
     * @property {string} title
     * @property {string} message
     * @property {() => void} onConfirm
     */

    /**
     * @param {ShowAlertParams} params
     */
    const showAlert = useCallback((/** @type {ShowAlertParams} */ params) => {
        setAlertModal({ show: true, title: params.title, message: params.message });
    }, []);

    /**
     * @param {import('react').FormEvent<HTMLFormElement>} e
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
     * @param {import('react').FormEvent<HTMLFormElement>} e
     */
    const submit = (e) => {
        e.preventDefault();
        if (editingType) {
            router.patch(
                route('admin.project-types.update', editingType.id),
                {
                    name: data.name,
                },
                {
                    onSuccess: () => {
                        setOpen(false);
                        setEditingType(null);
                        reset();
                    },
                }
            );
        } else {
            post(route('admin.project-types.store'), {
                onSuccess: () => {
                    setOpen(false);
                    reset();
                },
            });
        }
    };

    /**
     * @param {{
     *   id: number;
     *   name: string;
     *   estimates_count: number;
     * }} type
     */
    const openEdit = (type) => {
        setEditingType(type);
        setData('name', type.name);
        setOpen(true);
    };

    /**
     * @param {{
     *   id: number;
     *   name: string;
     *   estimates_count: number;
     * }} type
     */
    const deleteType = (type) => {
        if (type.estimates_count > 0) {
            showAlert({
                title: 'Cannot Delete',
                message: `Cannot delete "${type.name}" because it is used by ${type.estimates_count} estimate(s).`,
            });
            return;
        }
        showConfirm({
            title: 'Delete Project Type',
            message: `Are you sure you want to delete "${type.name}"?`,
            onConfirm: () => {
                router.delete(route('admin.project-types.destroy', type.id));
            },
        });
    };

    /**
     * @param {boolean} open
     */
    const handleOpenChange = (open) => {
        setOpen(open);
        if (!open) {
            setEditingType(null);
            reset();
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-foreground">
                        Project Types
                    </h2>
                    <Dialog open={open} onOpenChange={handleOpenChange}>
                        <DialogTrigger asChild>
                            <Button>
                                <FolderPlus className="mr-2 h-4 w-4" />
                                {editingType ? 'Edit Project Type' : 'Create Project Type'}
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={submit}>
                                <DialogHeader>
                                    <DialogTitle>
                                        {editingType
                                            ? 'Edit Project Type'
                                            : 'Create New Project Type'}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {editingType
                                            ? 'Update the project type name.'
                                            : 'Add a new project type for categorizing estimates.'}
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2 text-left">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            required
                                        />
                                        {errors.name && (
                                            <div className="text-xs text-destructive">
                                                {errors.name}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={processing}>
                                        {editingType ? 'Update' : 'Create'}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            }
        >
            <Head title="Project Types" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden border border-border bg-card p-6 shadow-sm sm:rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Estimates</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {projectTypes.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={3}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No project types found. Create your first one!
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    projectTypes.map((type) => (
                                        <TableRow key={type.id}>
                                            <TableCell className="font-medium text-foreground">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(type)}
                                                    className="text-primary transition-colors hover:text-primary/80"
                                                >
                                                    {type.name}
                                                </button>
                                            </TableCell>
                                            <TableCell>
                                                <span
                                                    className={`rounded-full px-2 py-1 text-xs font-medium ${
                                                        type.estimates_count > 0
                                                            ? 'bg-primary text-primary-foreground'
                                                            : 'bg-secondary text-secondary-foreground'
                                                    }`}
                                                >
                                                    {type.estimates_count}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => openEdit(type)}
                                                    className="mr-2"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-destructive hover:text-destructive"
                                                    onClick={() => deleteType(type)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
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
