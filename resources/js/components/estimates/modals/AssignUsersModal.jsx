import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

/** @import {ReactNode} from 'react' */

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} name
 * @property {string} email
 */

/** @import {Dispatch, SetStateAction} from 'react' */

/**
 * @typedef {Object} AssignUsersModalProps
 * @property {boolean} isOpen
 * @property {() => void} onClose
 * @property {() => void} onAssign
 * @property {User[]} assignedUsers
 * @property {number[]} selectedUsers
 * @property {Dispatch<SetStateAction<number[]>>} setSelectedUsers
 * @property {User[]} [users]
 */

/**
 * Modal for assigning team members to an estimate.
 * @param {AssignUsersModalProps} props
 */
export function AssignUsersModal({
    isOpen,
    onClose,
    onAssign,
    users,
    assignedUsers,
    selectedUsers,
    setSelectedUsers,
}) {
    const handleToggleUser = (/** @type {number} */ userId) => {
        setSelectedUsers((prev) => {
            if (prev.includes(userId)) {
                return prev.filter((/** @type {number} */ id) => id !== userId);
            } else {
                return [...prev, userId];
            }
        });
    };

    const assignedUserIds = assignedUsers?.map((u) => u.id) || [];
    const availableUsers = users?.filter((user) => !assignedUserIds.includes(user.id)) || [];

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="flex max-h-[80vh] max-w-md flex-col overflow-hidden">
                <DialogHeader>
                    <DialogTitle>Assign Team Members</DialogTitle>
                    <DialogDescription>
                        Select team members to assign to this estimate.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex-1 space-y-2 overflow-y-auto py-4">
                    {availableUsers.map((user) => (
                        <div
                            key={user.id}
                            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                                selectedUsers.includes(user.id)
                                    ? 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30'
                                    : 'border-border bg-secondary/20 hover:bg-secondary/30'
                            }`}
                            onClick={() => handleToggleUser(user.id)}
                        >
                            <input
                                type="checkbox"
                                checked={selectedUsers.includes(user.id)}
                                onChange={() => handleToggleUser(user.id)}
                                className="mt-0.5 rounded border-gray-300"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="text-sm font-medium text-foreground">
                                    {user.name}
                                </div>
                                <div className="text-xs text-muted-foreground">{user.email}</div>
                            </div>
                        </div>
                    ))}
                    {availableUsers.length === 0 && (
                        <div className="py-8 text-center text-sm text-muted-foreground">
                            No additional users available to assign.
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={onAssign} disabled={selectedUsers.length === 0}>
                        Assign {selectedUsers.length} Member{selectedUsers.length !== 1 ? 's' : ''}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
