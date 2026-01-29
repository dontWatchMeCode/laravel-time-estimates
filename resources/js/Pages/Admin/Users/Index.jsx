// External imports
import { useState, useCallback } from 'react';
import { Head, useForm, router } from '@inertiajs/react';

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
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// Icons
import { Trash2, UserPlus, Shield, Users, UserCheck, KeyRound, Edit } from 'lucide-react';

// Components
import ConfirmModal from '@/Components/ConfirmModal';

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {string} role
 * @property {boolean} is_active
 * @property {boolean} can_manage_users
 * @property {boolean} can_manage_project_types
 * @property {boolean} can_assign
 * @property {boolean} can_finalize
 * @property {boolean} can_change_tags
 * @property {boolean} can_enforce_blind_estimation
 * @property {boolean} can_update_project_details
 * @property {boolean} [email_notifications_enabled]
 */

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
 * @property {User[]} users
 */

/**
 * @param {Props} props
 */
export default function Index({ auth, users }) {
    if (!auth.user) {
        return null;
    }

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editModal, setEditModal] = useState(
        /** @type {{ show: boolean; user: User | null; }} */ ({ show: false, user: null })
    );

    const { confirmModal, showConfirm, closeConfirm } = useConfirmModal();

    // Create user form
    const createForm = useForm({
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

    // Edit user form
    const editForm = useForm({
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

    // Handlers
    /**
     * @param {string} newRole
     * @param {object} form
     * @param {(key: string, value: unknown) => void} setData
     */
    const handleRoleChange = (newRole, form, setData) => {
        setData('role', newRole);
        setData('can_manage_users', false);
        setData('can_manage_project_types', false);
        setData('can_assign', false);
        setData('can_finalize', false);
        setData('can_change_tags', false);
        setData('can_enforce_blind_estimation', false);
        setData('can_update_project_details', false);
    };

    /**
     * @param {import('react').FormEvent<HTMLFormElement>} e
     */
    const submitCreate = (e) => {
        e.preventDefault();
        createForm.post(route('admin.users.store'), {
            onSuccess: () => {
                setIsCreateModalOpen(false);
                createForm.reset();
            },
        });
    };

    /**
     * @param {User} user
     */
    const openEditModal = (user) => {
        setEditModal({ show: true, user });
        editForm.setData({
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
        editForm.reset();
    };

    /**
     * @param {import('react').FormEvent<HTMLFormElement>} e
     */
    const submitEdit = (e) => {
        e.preventDefault();
        if (editModal.user) {
            editForm.patch(route('admin.users.update', editModal.user.id), {
                onSuccess: closeEditModal,
            });
        }
    };

    /**
     * @param {User} user
     */
    const toggleStatus = (user) => {
        router.patch(route('admin.users.update', user.id), { is_active: !user.is_active });
    };

    /**
     * @param {User} user
     * @param {string} newRole
     */
    const changeRole = (user, newRole) => {
        router.patch(route('admin.users.update', user.id), { role: newRole });
    };

    /**
     * @param {User} user
     */
    const deleteUser = (user) => {
        showConfirm('Delete User', `Are you sure you want to delete ${user.name}?`, () => {
            router.delete(route('admin.users.destroy', user.id));
        });
    };

    /**
     * @param {User} user
     */
    const impersonateUser = (user) => {
        router.post(route('admin.impersonate.start', user.id));
    };

    /**
     * @param {User} user
     * @param {import('react').MouseEvent<HTMLButtonElement>} [event]
     */
    const sendPasswordReset = (user, event) => {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        router.post(route('admin.users.send-password-reset', user.id));
    };

    /**
     * @param {User} user
     * @returns {boolean}
     */
    const canImpersonate = (user) => user.email !== auth.user?.email && user.is_active;

    /**
     * @param {User} user
     * @returns {boolean}
     */
    const canDelete = (user) => auth.user?.role === 'admin';

    return (
        <TooltipProvider>
            <AuthenticatedLayout
                header={
                    <UsersHeader
                        isCreateModalOpen={isCreateModalOpen}
                        setIsCreateModalOpen={setIsCreateModalOpen}
                        createForm={createForm}
                        onSubmitCreate={submitCreate}
                        onRoleChange={(role) =>
                            handleRoleChange(role, createForm, createForm.setData)
                        }
                        editModal={editModal}
                        closeEditModal={closeEditModal}
                        editForm={editForm}
                        onSubmitEdit={submitEdit}
                        onEditRoleChange={(role) =>
                            handleRoleChange(role, editForm, editForm.setData)
                        }
                        currentUserEmail={auth.user?.email}
                        currentUserRole={auth.user?.role}
                    />
                }
            >
                <Head title="User Management" />

                <div className="py-12">
                    <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                        <div className="overflow-hidden border border-border bg-card p-6 shadow-sm sm:rounded-lg">
                            <UsersTable
                                users={users}
                                currentUserEmail={auth.user?.email}
                                currentUserRole={auth.user?.role}
                                canDelete={canDelete}
                                onEdit={openEditModal}
                                onChangeRole={changeRole}
                                onToggleStatus={toggleStatus}
                                onDelete={deleteUser}
                                onImpersonate={impersonateUser}
                                onSendPasswordReset={sendPasswordReset}
                                canImpersonate={canImpersonate}
                            />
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
        </TooltipProvider>
    );
}

/**
 * @typedef {Object} UsersHeaderProps
 * @property {boolean} isCreateModalOpen
 * @property {(open: boolean) => void} setIsCreateModalOpen
 * @property {any} createForm
 * @property {(e: import('react').FormEvent<HTMLFormElement>) => void} onSubmitCreate
 * @property {(newRole: string, form: object, setData: (key: string, value: unknown) => void) => void} onRoleChange
 * @property {{ show: boolean; user: User | null; }} editModal
 * @property {() => void} closeEditModal
 * @property {any} editForm
 * @property {(e: import('react').FormEvent<HTMLFormElement>) => void} onSubmitEdit
 * @property {(newRole: string, form: object, setData: (key: string, value: unknown) => void) => void} onEditRoleChange
 * @property {string} currentUserEmail
 * @property {string} currentUserRole
 */

/**
 * Page header with create and edit dialogs.
 * @param {UsersHeaderProps} props
 */
function UsersHeader({
    isCreateModalOpen,
    setIsCreateModalOpen,
    createForm,
    onSubmitCreate,
    onRoleChange,
    editModal,
    closeEditModal,
    editForm,
    onSubmitEdit,
    onEditRoleChange,
    currentUserEmail,
    currentUserRole,
}) {
    return (
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold leading-tight text-foreground">User Management</h2>
            <CreateUserDialog
                isOpen={isCreateModalOpen}
                setIsOpen={setIsCreateModalOpen}
                form={createForm}
                onSubmit={onSubmitCreate}
                onRoleChange={onRoleChange}
                currentUserRole={currentUserRole}
            />
            <EditUserDialog
                isOpen={editModal.show}
                onClose={closeEditModal}
                user={editModal.user}
                form={editForm}
                onSubmit={onSubmitEdit}
                onRoleChange={onEditRoleChange}
                currentUserEmail={currentUserEmail}
                currentUserRole={currentUserRole}
            />
        </div>
    );
}

/**
 * @typedef {Object} CreateUserDialogProps
 * @property {boolean} isOpen
 * @property {(open: boolean) => void} setIsOpen
 * @property {any} form
 * @property {(e: import('react').FormEvent<HTMLFormElement>) => void} onSubmit
 * @property {(newRole: string, form: object, setData: (key: string, value: unknown) => void) => void} onRoleChange
 * @property {string} currentUserRole
 */

/**
 * Create user dialog.
 * @param {CreateUserDialogProps} props
 */
function CreateUserDialog({ isOpen, setIsOpen, form, onSubmit, onRoleChange, currentUserRole }) {
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Create User
                </Button>
            </DialogTrigger>
            <DialogContent>
                <form onSubmit={onSubmit}>
                    <DialogHeader>
                        <DialogTitle>Create New User</DialogTitle>
                        <DialogDescription>Add a new team member to the system.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <FormField
                            id="name"
                            label="Name"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            error={form.errors.name}
                            required
                        />
                        <FormField
                            id="email"
                            label="Email"
                            type="email"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            error={form.errors.email}
                            required
                        />
                        <FormField
                            id="password"
                            label="Password"
                            type="password"
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            error={form.errors.password}
                            required
                        />
                        <FormField
                            id="password_confirmation"
                            label="Confirm Password"
                            type="password"
                            value={form.data.password_confirmation}
                            onChange={(e) => form.setData('password_confirmation', e.target.value)}
                            required
                        />
                        <RoleSelector
                            value={form.data.role}
                            onChange={(val) => onRoleChange(val, form, form.setData)}
                            error={form.errors.role}
                            disabled={currentUserRole === 'manager'}
                            currentUserRole={currentUserRole}
                        />
                        <PermissionsSection
                            role={form.data.role}
                            data={form.data}
                            setData={form.setData}
                        />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={form.processing}>
                            Create User
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/**
 * @typedef {Object} EditUserDialogProps
 * @property {boolean} isOpen
 * @property {() => void} onClose
 * @property {User | null} user
 * @property {any} form
 * @property {(e: import('react').FormEvent<HTMLFormElement>) => void} onSubmit
 * @property {(newRole: string, form: object, setData: (key: string, value: unknown) => void) => void} onRoleChange
 * @property {string} currentUserEmail
 * @property {string} currentUserRole
 */

/**
 * Edit user dialog.
 * @param {EditUserDialogProps} props
 */
function EditUserDialog({
    isOpen,
    onClose,
    user,
    form,
    onSubmit,
    onRoleChange,
    currentUserEmail,
    currentUserRole,
}) {
    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <form onSubmit={onSubmit}>
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>Update user information and settings.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <FormField
                            id="edit-name"
                            label="Name"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            error={form.errors.name}
                            required
                        />
                        <FormField
                            id="edit-email"
                            label="Email"
                            type="email"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            error={form.errors.email}
                            required
                        />
                        <RoleSelector
                            value={form.data.role}
                            onChange={(val) => onRoleChange(val, form, form.setData)}
                            error={form.errors.role}
                            disabled={
                                user?.email === currentUserEmail || currentUserRole === 'manager'
                            }
                            idPrefix="edit-"
                            currentUserRole={currentUserRole}
                        />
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
                                checked={form.data.email_notifications_enabled}
                                onCheckedChange={(checked) =>
                                    form.setData('email_notifications_enabled', checked)
                                }
                            />
                        </div>
                        <PermissionsSection
                            role={form.data.role}
                            data={form.data}
                            setData={form.setData}
                            idPrefix="edit-"
                        />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={form.processing}>
                            Save Changes
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/**
 * @typedef {Object} FormFieldProps
 * @property {string} id
 * @property {string} label
 * @property {'text' | 'email' | 'password'} [type]
 * @property {string} value
 * @property {(e: import('react').ChangeEvent<HTMLInputElement>) => void} onChange
 * @property {string} [error]
 * @property {boolean} [required]
 */

/**
 * Reusable form field.
 * @param {FormFieldProps} props
 */
function FormField({ id, label, type = 'text', value, onChange, error, required }) {
    return (
        <div className="grid gap-2 text-left">
            <Label htmlFor={id}>{label}</Label>
            <Input id={id} type={type} value={value} onChange={onChange} required={required} />
            {error && <div className="text-xs text-destructive">{error}</div>}
        </div>
    );
}

/**
 * @typedef {Object} RoleSelectorProps
 * @property {string} value
 * @property {(val: string) => void} onChange
 * @property {string} [error]
 * @property {boolean} [disabled]
 * @property {string} [idPrefix]
 * @property {string} currentUserRole
 */

/**
 * Role selector component.
 * @param {RoleSelectorProps} props
 */
function RoleSelector({ value, onChange, error, disabled, idPrefix = '', currentUserRole }) {
    const isManager = currentUserRole === 'manager';

    return (
        <div className="grid gap-2 text-left">
            <Label htmlFor={`${idPrefix}role`}>Role</Label>
            <Select value={value} onValueChange={onChange} disabled={disabled}>
                <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="member">Member</SelectItem>
                    {!isManager && (
                        <>
                            <SelectItem value="manager">Manager</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                        </>
                    )}
                </SelectContent>
            </Select>
            {error && <div className="text-xs text-destructive">{error}</div>}
        </div>
    );
}

/**
 * @typedef {Object} PermissionsSectionProps
 * @property {string} role
 * @property {{
 *   can_manage_users?: boolean;
 *   can_manage_project_types?: boolean;
 *   can_assign?: boolean;
 *   can_finalize?: boolean;
 *   can_change_tags?: boolean;
 *   can_enforce_blind_estimation?: boolean;
 *   can_update_project_details?: boolean;
 * }} data
 * @property {(key: string, value: boolean) => void} setData
 * @property {string} [idPrefix]
 */

/**
 * Permissions section based on role.
 * @param {PermissionsSectionProps} props
 */
function PermissionsSection({ role, data, setData, idPrefix = '' }) {
    /** @type {{key: 'can_manage_users' | 'can_manage_project_types' | 'can_assign' | 'can_finalize' | 'can_change_tags' | 'can_enforce_blind_estimation' | 'can_update_project_details', label: string, roles: string[]}[]} */
    const permissions = [
        { key: 'can_manage_users', label: 'Manage Users', roles: ['manager'] },
        { key: 'can_manage_project_types', label: 'Manage Project Types', roles: ['manager'] },
        { key: 'can_assign', label: 'Can Assign Users', roles: ['member'] },
        { key: 'can_finalize', label: 'Can Finalize/Unfinalize Estimates', roles: ['member'] },
        { key: 'can_change_tags', label: 'Can Change Tags', roles: ['member'] },
        {
            key: 'can_enforce_blind_estimation',
            label: 'Can Enforce Blind Estimation',
            roles: ['member'],
        },
        {
            key: 'can_update_project_details',
            label: 'Can Update Project Details',
            roles: ['member'],
        },
    ];

    const visiblePermissions = permissions.filter((p) => p.roles.includes(role));

    return (
        <div className="space-y-3">
            <Label className="text-base font-semibold">Permissions</Label>
            <div className="space-y-2 pl-2">
                {visiblePermissions.length > 0 ? (
                    <>
                        {visiblePermissions.map((permission) => {
                            /** @type {'can_manage_users' | 'can_manage_project_types' | 'can_assign' | 'can_finalize' | 'can_change_tags' | 'can_enforce_blind_estimation' | 'can_update_project_details'} */
                            const key = permission.key;
                            return (
                                <div key={key} className="flex items-center justify-between">
                                    <Label
                                        htmlFor={`${idPrefix}${key}`}
                                        className="text-sm font-normal"
                                    >
                                        {permission.label}
                                    </Label>
                                    <Switch
                                        id={`${idPrefix}${key}`}
                                        checked={/** @type {boolean} */ (data[key])}
                                        onCheckedChange={(checked) => setData(key, checked)}
                                    />
                                </div>
                            );
                        })}
                        {role === 'manager' && (
                            <p className="text-xs text-muted-foreground">
                                Managers have implicit access to assign users, finalize estimates,
                                change tags, enforce blind estimation, and update project details.
                            </p>
                        )}
                    </>
                ) : role === 'admin' ? (
                    <p className="text-xs text-muted-foreground">
                        Admins have full access to all permissions.
                    </p>
                ) : null}
            </div>
        </div>
    );
}

/**
 * @typedef {Object} UsersTableProps
 * @property {User[]} users
 * @property {string} currentUserEmail
 * @property {string} currentUserRole
 * @property {(user: User) => boolean} canDelete
 * @property {(user: User) => void} onEdit
 * @property {(user: User, newRole: string) => void} onChangeRole
 * @property {(user: User) => void} onToggleStatus
 * @property {(user: User) => void} onDelete
 * @property {(user: User) => void} onImpersonate
 * @property {(user: User, event?: import('react').MouseEvent<HTMLButtonElement>) => void} onSendPasswordReset
 * @property {(user: User) => boolean} canImpersonate
 */

/**
 * Users table.
 * @param {UsersTableProps} props
 */
function UsersTable({
    users,
    currentUserEmail,
    currentUserRole,
    canDelete,
    onEdit,
    onChangeRole,
    onToggleStatus,
    onDelete,
    onImpersonate,
    onSendPasswordReset,
    canImpersonate,
}) {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>
                        <Tooltip>
                            <TooltipTrigger>Status</TooltipTrigger>
                            <TooltipContent>
                                <p>Managers can activate/deactivate members only</p>
                            </TooltipContent>
                        </Tooltip>
                    </TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {users.map((user) => (
                    <TableRow key={user.id}>
                        <TableCell className="font-medium text-foreground">
                            {user.name}
                            {user.email === currentUserEmail && (
                                <Badge variant="outline" className="ml-2">
                                    You
                                </Badge>
                            )}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{user.email}</TableCell>
                        <TableCell>
                            <UserRoleSelect
                                user={user}
                                currentUserRole={currentUserRole}
                                onChangeRole={onChangeRole}
                            />
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={user.is_active}
                                    onCheckedChange={() => onToggleStatus(user)}
                                    disabled={
                                        user.email === currentUserEmail ||
                                        (currentUserRole === 'manager' && user.role !== 'member')
                                    }
                                />
                                <Badge
                                    variant={user.is_active ? 'default' : 'secondary'}
                                    className=""
                                >
                                    {user.is_active ? 'ACTIVE' : 'DEACTIVATED'}
                                </Badge>
                            </div>
                        </TableCell>
                        <TableCell className="text-right">
                            <UserActions
                                user={user}
                                currentUserEmail={currentUserEmail}
                                canDelete={canDelete}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onImpersonate={onImpersonate}
                                onSendPasswordReset={onSendPasswordReset}
                                canImpersonate={canImpersonate}
                            />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

/**
 * @typedef {Object} UserRoleSelectProps
 * @property {User} user
 * @property {string} currentUserRole
 * @property {(user: User, newRole: string) => void} onChangeRole
 */

/**
 * Role selector for user table.
 * @param {UserRoleSelectProps} props
 */
function UserRoleSelect({ user, currentUserRole, onChangeRole }) {
    const isManager = currentUserRole === 'manager';

    /**
     * @param {string} role
     */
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
        <Select
            value={user.role}
            onValueChange={(newRole) => onChangeRole(user, newRole)}
            disabled={isManager}
        >
            <SelectTrigger className="h-8 w-[120px]">
                <div className="flex items-center">
                    {getRoleIcon(user.role)}
                    <SelectValue />
                </div>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="member">Member</SelectItem>
                {!isManager && (
                    <>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                    </>
                )}
            </SelectContent>
        </Select>
    );
}

/**
 * @typedef {Object} UserActionsProps
 * @property {User} user
 * @property {string} currentUserEmail
 * @property {(user: User) => boolean} canDelete
 * @property {(user: User) => void} onEdit
 * @property {(user: User) => void} onDelete
 * @property {(user: User) => void} onImpersonate
 * @property {(user: User, event?: import('react').MouseEvent<HTMLButtonElement>) => void} onSendPasswordReset
 * @property {(user: User) => boolean} canImpersonate
 */

/**
 * User action buttons.
 * @param {UserActionsProps} props
 */
function UserActions({
    user,
    currentUserEmail,
    canDelete,
    onEdit,
    onDelete,
    onImpersonate,
    onSendPasswordReset,
    canImpersonate,
}) {
    return (
        <div className="flex justify-end gap-2">
            <Tooltip>
                <TooltipTrigger asChild>
                    <span className="inline-flex">
                        <Button variant="ghost" size="sm" onClick={() => onEdit(user)}>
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
                            onClick={() => onImpersonate(user)}
                            disabled={!canImpersonate(user)}
                        >
                            <UserCheck className="h-4 w-4" />
                        </Button>
                    </span>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Impersonate user</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <span className="inline-flex">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => onSendPasswordReset(user, e)}
                        >
                            <KeyRound className="h-4 w-4" />
                        </Button>
                    </span>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Send password reset</p>
                </TooltipContent>
            </Tooltip>
            {canDelete(user) && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <span className="inline-flex">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => onDelete(user)}
                                disabled={user.email === currentUserEmail}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </span>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Delete user</p>
                    </TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}
