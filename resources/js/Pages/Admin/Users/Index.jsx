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
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useState, useCallback } from 'react';
import { Trash2, UserPlus, Shield, Users, UserCheck, KeyRound, Edit } from 'lucide-react';
import ConfirmModal from '@/Components/ConfirmModal';

export default function Index({ auth, users }) {
    const [open, setOpen] = useState(false);
    const [editModal, setEditModal] = useState({
        show: false,
        user: null,
    });
    const [confirmModal, setConfirmModal] = useState({
        show: false,
        title: '',
        message: '',
        onConfirm: null,
    });
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'member',
        can_manage_users: false,
        can_manage_project_types: false,
        can_assign: false,
        can_finalize: false,
        can_change_tags: false,
        can_enforce_blind_estimation: false,
        can_update_project_details: false,
    });

    const handleRoleChange = (newRole) => {
        setData('role', newRole);
        setData('can_manage_users', false);
        setData('can_manage_project_types', false);
        setData('can_assign', false);
        setData('can_finalize', false);
        setData('can_change_tags', false);
        setData('can_enforce_blind_estimation', false);
        setData('can_update_project_details', false);
    };

    const handleEditRoleChange = (newRole) => {
        setEditData('role', newRole);
        setEditData('can_manage_users', false);
        setEditData('can_manage_project_types', false);
        setEditData('can_assign', false);
        setEditData('can_finalize', false);
        setEditData('can_change_tags', false);
        setEditData('can_enforce_blind_estimation', false);
        setEditData('can_update_project_details', false);
    };
    const {
        data: editData,
        setData: setEditData,
        patch: editPatch,
        processing: editProcessing,
        errors: editErrors,
        reset: editReset,
    } = useForm({
        name: '',
        email: '',
        role: 'member',
        email_notifications_enabled: true,
        can_manage_users: false,
        can_manage_project_types: false,
        can_assign: false,
        can_finalize: false,
        can_change_tags: false,
        can_enforce_blind_estimation: false,
        can_update_project_details: false,
    });

    const canImpersonate = (user) => {
        return user.email !== auth.user.email && user.is_active;
    };

    const showConfirm = useCallback((title, message, onConfirm) => {
        setConfirmModal({ show: true, title, message, onConfirm });
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.users.store'), {
            onSuccess: () => {
                setOpen(false);
                reset();
            },
        });
    };

    const openEditModal = (user) => {
        setEditModal({ show: true, user });
        setEditData({
            name: user.name,
            email: user.email,
            role: user.role,
            email_notifications_enabled: user.email_notifications_enabled ?? true,
            can_manage_users: user.can_manage_users ?? false,
            can_manage_project_types: user.can_manage_project_types ?? false,
            can_assign: user.can_assign ?? false,
            can_finalize: user.can_finalize ?? false,
            can_change_tags: user.can_change_tags ?? false,
            can_enforce_blind_estimation: user.can_enforce_blind_estimation ?? false,
            can_update_project_details: user.can_update_project_details ?? false,
        });
    };

    const closeEditModal = () => {
        setEditModal({ show: false, user: null });
        editReset();
    };

    const submitEdit = (e) => {
        e.preventDefault();
        editPatch(route('admin.users.update', editModal.user.id), {
            onSuccess: () => {
                closeEditModal();
            },
        });
    };

    const toggleStatus = (user) => {
        router.patch(route('admin.users.update', user.id), {
            is_active: !user.is_active,
        });
    };

    const changeRole = (user, newRole) => {
        router.patch(route('admin.users.update', user.id), {
            role: newRole,
        });
    };

    const deleteUser = (user) => {
        showConfirm('Delete User', `Are you sure you want to delete ${user.name}?`, () => {
            router.delete(route('admin.users.destroy', user.id));
        });
    };

    const impersonateUser = (user) => {
        router.post(route('admin.impersonate.start', user.id));
    };

    const sendPasswordReset = (user, event) => {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        router.post(route('admin.users.send-password-reset', user.id));
    };

    const getRoleBadgeVariant = (role) => {
        switch (role) {
            case 'admin':
                return 'default';
            case 'manager':
                return 'outline';
            default:
                return 'secondary';
        }
    };

    const getRoleIcon = (role) => {
        switch (role) {
            case 'admin':
                return <Shield className="mr-1 h-3 w-3" />;
            case 'manager':
                return <Users className="mr-1 h-3 w-3" />;
            default:
                return null;
        }
    };

    return (
        <TooltipProvider>
            <AuthenticatedLayout
                header={
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold leading-tight text-foreground">
                            User Management
                        </h2>
                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <UserPlus className="mr-2 h-4 w-4" />
                                    Create User
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <form onSubmit={submit}>
                                    <DialogHeader>
                                        <DialogTitle>Create New User</DialogTitle>
                                        <DialogDescription>
                                            Add a new team member to the system.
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
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor="email">Email</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                required
                                            />
                                            {errors.email && (
                                                <div className="text-xs text-destructive">
                                                    {errors.email}
                                                </div>
                                            )}
                                        </div>
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor="password">Password</Label>
                                            <Input
                                                id="password"
                                                type="password"
                                                value={data.password}
                                                onChange={(e) =>
                                                    setData('password', e.target.value)
                                                }
                                                required
                                            />
                                            {errors.password && (
                                                <div className="text-xs text-destructive">
                                                    {errors.password}
                                                </div>
                                            )}
                                        </div>
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor="password_confirmation">
                                                Confirm Password
                                            </Label>
                                            <Input
                                                id="password_confirmation"
                                                type="password"
                                                value={data.password_confirmation}
                                                onChange={(e) =>
                                                    setData('password_confirmation', e.target.value)
                                                }
                                                required
                                            />
                                        </div>
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor="role">Role</Label>
                                            <Select
                                                value={data.role}
                                                onValueChange={handleRoleChange}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select role" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="member">Member</SelectItem>
                                                    <SelectItem value="manager">Manager</SelectItem>
                                                    <SelectItem value="admin">Admin</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {errors.role && (
                                                <div className="text-xs text-destructive">
                                                    {errors.role}
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-3">
                                            <Label className="text-base font-semibold">
                                                Permissions
                                            </Label>
                                            <div className="space-y-2 pl-2">
                                                {data.role === 'manager' && (
                                                    <>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="can_manage_users"
                                                                className="text-sm font-normal"
                                                            >
                                                                Manage Users
                                                            </Label>
                                                            <Switch
                                                                id="can_manage_users"
                                                                checked={data.can_manage_users}
                                                                onCheckedChange={(checked) =>
                                                                    setData(
                                                                        'can_manage_users',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="can_manage_project_types"
                                                                className="text-sm font-normal"
                                                            >
                                                                Manage Project Types
                                                            </Label>
                                                            <Switch
                                                                id="can_manage_project_types"
                                                                checked={
                                                                    data.can_manage_project_types
                                                                }
                                                                onCheckedChange={(checked) =>
                                                                    setData(
                                                                        'can_manage_project_types',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <p className="text-xs text-muted-foreground">
                                                            Managers have implicit access to assign
                                                            users, finalize estimates, change tags,
                                                            enforce blind estimation, and update
                                                            project details.
                                                        </p>
                                                    </>
                                                )}
                                                {data.role === 'member' && (
                                                    <>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="can_assign"
                                                                className="text-sm font-normal"
                                                            >
                                                                Can Assign Users
                                                            </Label>
                                                            <Switch
                                                                id="can_assign"
                                                                checked={data.can_assign}
                                                                onCheckedChange={(checked) =>
                                                                    setData('can_assign', checked)
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="can_finalize"
                                                                className="text-sm font-normal"
                                                            >
                                                                Can Finalize/Unfinalize Estimates
                                                            </Label>
                                                            <Switch
                                                                id="can_finalize"
                                                                checked={data.can_finalize}
                                                                onCheckedChange={(checked) =>
                                                                    setData('can_finalize', checked)
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="can_change_tags"
                                                                className="text-sm font-normal"
                                                            >
                                                                Can Change Tags
                                                            </Label>
                                                            <Switch
                                                                id="can_change_tags"
                                                                checked={data.can_change_tags}
                                                                onCheckedChange={(checked) =>
                                                                    setData(
                                                                        'can_change_tags',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="can_enforce_blind_estimation"
                                                                className="text-sm font-normal"
                                                            >
                                                                Can Enforce Blind Estimation
                                                            </Label>
                                                            <Switch
                                                                id="can_enforce_blind_estimation"
                                                                checked={
                                                                    data.can_enforce_blind_estimation
                                                                }
                                                                onCheckedChange={(checked) =>
                                                                    setData(
                                                                        'can_enforce_blind_estimation',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="can_update_project_details"
                                                                className="text-sm font-normal"
                                                            >
                                                                Can Update Project Details
                                                            </Label>
                                                            <Switch
                                                                id="can_update_project_details"
                                                                checked={
                                                                    data.can_update_project_details
                                                                }
                                                                onCheckedChange={(checked) =>
                                                                    setData(
                                                                        'can_update_project_details',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                    </>
                                                )}
                                                {data.role === 'admin' && (
                                                    <p className="text-xs text-muted-foreground">
                                                        Admins have full access to all permissions.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit" disabled={processing}>
                                            Create User
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                        <Dialog
                            open={editModal.show}
                            onOpenChange={(open) => !open && closeEditModal()}
                        >
                            <DialogContent>
                                <form onSubmit={submitEdit}>
                                    <DialogHeader>
                                        <DialogTitle>Edit User</DialogTitle>
                                        <DialogDescription>
                                            Update user information and settings.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor="edit-name">Name</Label>
                                            <Input
                                                id="edit-name"
                                                value={editData.name}
                                                onChange={(e) =>
                                                    setEditData('name', e.target.value)
                                                }
                                                required
                                            />
                                            {editErrors.name && (
                                                <div className="text-xs text-destructive">
                                                    {editErrors.name}
                                                </div>
                                            )}
                                        </div>
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor="edit-email">Email</Label>
                                            <Input
                                                id="edit-email"
                                                type="email"
                                                value={editData.email}
                                                onChange={(e) =>
                                                    setEditData('email', e.target.value)
                                                }
                                                required
                                            />
                                            {editErrors.email && (
                                                <div className="text-xs text-destructive">
                                                    {editErrors.email}
                                                </div>
                                            )}
                                        </div>
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor="edit-role">Role</Label>
                                            <Select
                                                value={editData.role}
                                                onValueChange={handleEditRoleChange}
                                                disabled={editModal.user?.email === auth.user.email}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select role" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="member">Member</SelectItem>
                                                    <SelectItem value="manager">Manager</SelectItem>
                                                    <SelectItem value="admin">Admin</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {editErrors.role && (
                                                <div className="text-xs text-destructive">
                                                    {editErrors.role}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="grid gap-1 text-left">
                                                <Label htmlFor="edit-email-notifications">
                                                    Email Notifications
                                                </Label>
                                                <p className="text-xs text-muted-foreground">
                                                    Receive email notifications for updates
                                                </p>
                                            </div>
                                            <Switch
                                                id="edit-email-notifications"
                                                checked={editData.email_notifications_enabled}
                                                onCheckedChange={(checked) =>
                                                    setEditData(
                                                        'email_notifications_enabled',
                                                        checked
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <Label className="text-base font-semibold">
                                                Permissions
                                            </Label>
                                            <div className="space-y-2 pl-2">
                                                {editData.role === 'manager' && (
                                                    <>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="edit-can_manage_users"
                                                                className="text-sm font-normal"
                                                            >
                                                                Manage Users
                                                            </Label>
                                                            <Switch
                                                                id="edit-can_manage_users"
                                                                checked={editData.can_manage_users}
                                                                onCheckedChange={(checked) =>
                                                                    setEditData(
                                                                        'can_manage_users',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="edit-can_manage_project_types"
                                                                className="text-sm font-normal"
                                                            >
                                                                Manage Project Types
                                                            </Label>
                                                            <Switch
                                                                id="edit-can_manage_project_types"
                                                                checked={
                                                                    editData.can_manage_project_types
                                                                }
                                                                onCheckedChange={(checked) =>
                                                                    setEditData(
                                                                        'can_manage_project_types',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <p className="text-xs text-muted-foreground">
                                                            Managers have implicit access to assign
                                                            users, finalize estimates, change tags,
                                                            enforce blind estimation, and update
                                                            project details.
                                                        </p>
                                                    </>
                                                )}
                                                {editData.role === 'member' && (
                                                    <>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="edit-can_assign"
                                                                className="text-sm font-normal"
                                                            >
                                                                Can Assign Users
                                                            </Label>
                                                            <Switch
                                                                id="edit-can_assign"
                                                                checked={editData.can_assign}
                                                                onCheckedChange={(checked) =>
                                                                    setEditData(
                                                                        'can_assign',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="edit-can_finalize"
                                                                className="text-sm font-normal"
                                                            >
                                                                Can Finalize/Unfinalize Estimates
                                                            </Label>
                                                            <Switch
                                                                id="edit-can_finalize"
                                                                checked={editData.can_finalize}
                                                                onCheckedChange={(checked) =>
                                                                    setEditData(
                                                                        'can_finalize',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="edit-can_change_tags"
                                                                className="text-sm font-normal"
                                                            >
                                                                Can Change Tags
                                                            </Label>
                                                            <Switch
                                                                id="edit-can_change_tags"
                                                                checked={editData.can_change_tags}
                                                                onCheckedChange={(checked) =>
                                                                    setEditData(
                                                                        'can_change_tags',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="edit-can_enforce_blind_estimation"
                                                                className="text-sm font-normal"
                                                            >
                                                                Can Enforce Blind Estimation
                                                            </Label>
                                                            <Switch
                                                                id="edit-can_enforce_blind_estimation"
                                                                checked={
                                                                    editData.can_enforce_blind_estimation
                                                                }
                                                                onCheckedChange={(checked) =>
                                                                    setEditData(
                                                                        'can_enforce_blind_estimation',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Label
                                                                htmlFor="edit-can_update_project_details"
                                                                className="text-sm font-normal"
                                                            >
                                                                Can Update Project Details
                                                            </Label>
                                                            <Switch
                                                                id="edit-can_update_project_details"
                                                                checked={
                                                                    editData.can_update_project_details
                                                                }
                                                                onCheckedChange={(checked) =>
                                                                    setEditData(
                                                                        'can_update_project_details',
                                                                        checked
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                    </>
                                                )}
                                                {editData.role === 'admin' && (
                                                    <p className="text-xs text-muted-foreground">
                                                        Admins have full access to all permissions.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit" disabled={editProcessing}>
                                            Save Changes
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                }
            >
                <Head title="User Management" />

                <div className="py-12">
                    <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                        <div className="overflow-hidden border border-border bg-card p-6 shadow-sm sm:rounded-lg">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.map((user) => (
                                        <TableRow key={user.id}>
                                            <TableCell className="font-medium text-foreground">
                                                {user.name}
                                                {user.email === auth.user.email && (
                                                    <Badge variant="outline" className="ml-2">
                                                        You
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {user.email}
                                            </TableCell>
                                            <TableCell>
                                                <Select
                                                    value={user.role}
                                                    onValueChange={(newRole) =>
                                                        changeRole(user, newRole)
                                                    }
                                                    disabled={user.email === auth.user.email}
                                                >
                                                    <SelectTrigger className="h-8 w-[120px]">
                                                        <div className="flex items-center">
                                                            {getRoleIcon(user.role)}
                                                            <SelectValue />
                                                        </div>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="member">
                                                            Member
                                                        </SelectItem>
                                                        <SelectItem value="manager">
                                                            Manager
                                                        </SelectItem>
                                                        <SelectItem value="admin">Admin</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Switch
                                                        checked={user.is_active}
                                                        onCheckedChange={() => toggleStatus(user)}
                                                        disabled={user.email === auth.user.email}
                                                    />
                                                    <Badge
                                                        variant={
                                                            user.is_active ? 'default' : 'secondary'
                                                        }
                                                    >
                                                        {user.is_active ? 'ACTIVE' : 'DEACTIVATED'}
                                                    </Badge>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <span className="inline-flex">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        openEditModal(user)
                                                                    }
                                                                >
                                                                    <Edit className="h-4 w-4" />
                                                                </Button>
                                                            </span>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Edit user</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <span className="inline-flex">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        impersonateUser(user)
                                                                    }
                                                                    disabled={!canImpersonate(user)}
                                                                >
                                                                    <UserCheck className="h-4 w-4" />
                                                                </Button>
                                                            </span>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>
                                                                {!user.is_active
                                                                    ? 'Cannot impersonate deactivated user'
                                                                    : user.email === auth.user.email
                                                                      ? 'Cannot impersonate yourself'
                                                                      : 'Impersonate user'}
                                                            </p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <span className="inline-flex">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={(event) =>
                                                                        sendPasswordReset(
                                                                            user,
                                                                            event
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        user.email ===
                                                                        auth.user.email
                                                                    }
                                                                >
                                                                    <KeyRound className="h-4 w-4" />
                                                                </Button>
                                                            </span>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>
                                                                {user.email === auth.user.email
                                                                    ? 'Cannot send reset link to yourself'
                                                                    : 'Send password reset email'}
                                                            </p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() => deleteUser(user)}
                                                        disabled={user.email === auth.user.email}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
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
        </TooltipProvider>
    );
}
