import { Button } from '@/components/ui/button';
import { CardContent, CardTitle } from '@/components/ui/card';
import { ChevronDown, ChevronUp, Users, UserPlus, UserMinus } from 'lucide-react';

/**
 * Sidebar section for managing team assignments.
 * @param {any} props
 */
export function TeamAssignments({
    isOpen,
    onToggle,
    assignedUsers,
    onUnassignUser,
    onOpenAssignModal,
    canAssignUsers,
}) {
    if (!canAssignUsers) {
        return null;
    }

    return (
        <>
            <div className="border-t border-border">
                <button
                    className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-secondary/50"
                    onClick={onToggle}
                >
                    <CardTitle className="flex items-center gap-2 text-base font-medium">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        Team Assignments
                    </CardTitle>
                    {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                </button>
            </div>
            <CardContent className={isOpen ? 'space-y-4 pt-4' : 'hidden'}>
                {assignedUsers && assignedUsers.length > 0 ? (
                    <div className="space-y-2">
                        {assignedUsers.map((/** @type {any} */ assignedUser) => (
                            <AssignedUserCard
                                key={assignedUser.id}
                                user={assignedUser}
                                onUnassign={() => onUnassignUser(assignedUser.id)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="py-8 text-center text-sm text-muted-foreground">
                        No team members assigned yet
                    </div>
                )}
                <Button variant="default" className="w-full text-sm" onClick={onOpenAssignModal}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Assign Team Members
                </Button>
            </CardContent>
        </>
    );
}

/**
 * Card for a single assigned user.
 * @param {any} props
 */
function AssignedUserCard({ user, onUnassign }) {
    const initials = user.name
        .split(' ')
        .map((/** @type {string} */ n) => n[0])
        .join('');

    return (
        <div className="flex items-center justify-between rounded-lg border border-border/50 bg-secondary/30 p-3">
            <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {initials}
                </div>
                <div>
                    <div className="text-sm font-medium text-foreground">{user.name}</div>
                    <div className="text-xs text-muted-foreground">{user.email}</div>
                </div>
            </div>
            <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                onClick={onUnassign}
            >
                <UserMinus className="h-4 w-4" />
            </Button>
        </div>
    );
}
