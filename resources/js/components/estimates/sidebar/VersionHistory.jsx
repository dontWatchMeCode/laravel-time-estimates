import { Link } from '@inertiajs/react';
import { CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp, GitBranch } from 'lucide-react';

/**
 * Sidebar section showing estimate version history (parent/children).
 * @param {any} props
 */
export function VersionHistory({ isOpen, onToggle, estimate }) {
    const hasVersionHistory = estimate.parent !== null || estimate.children?.length > 0;

    if (!hasVersionHistory) {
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
                        <GitBranch className="h-4 w-4 text-muted-foreground" />
                        Version History
                    </CardTitle>
                    {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                </button>
            </div>
            <CardContent className={isOpen ? 'space-y-4 pt-4' : 'hidden'}>
                {estimate.parent && <ParentEstimateCard parent={estimate.parent} />}
                {estimate.children?.length > 0 && (
                    <ChildEstimatesList children={estimate.children} />
                )}
            </CardContent>
        </>
    );
}

/**
 * Card showing the parent estimate.
 * @param {any} props
 */
function ParentEstimateCard({ parent }) {
    return (
        <div className="flex items-start gap-3 rounded-lg border border-border/50 bg-secondary/30 p-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                R
            </div>
            <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                        Parent: {parent.title}
                    </span>
                    <Badge variant="secondary" className="text-[10px]">
                        Rough
                    </Badge>
                </div>
                <div className="mb-2 text-xs text-muted-foreground">
                    By {parent.user?.name} • {new Date(parent.created_at).toLocaleDateString()}
                </div>
                <Link
                    href={route('estimates.show', parent.id)}
                    className="text-xs text-primary hover:underline"
                >
                    View Original Estimate →
                </Link>
            </div>
        </div>
    );
}

/**
 * List of child estimates.
 * @param {any} props
 */
function ChildEstimatesList({ children }) {
    return (
        <div>
            <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                Detailed Versions ({children.length})
            </div>
            <div className="space-y-2">
                {children.map((/** @type {any} */ child) => (
                    <div
                        key={child.id}
                        className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50/50 p-3 dark:border-blue-900/30 dark:bg-blue-950/20"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                            D
                        </div>
                        <div className="flex-1">
                            <div className="mb-1 flex items-center gap-2">
                                <span className="text-sm font-semibold text-foreground">
                                    {child.title}
                                </span>
                                <Badge variant="secondary" className="text-[10px]">
                                    Detailed
                                </Badge>
                                {child.status === 'finalized' && (
                                    <Badge className="text-[10px]">Finalized</Badge>
                                )}
                            </div>
                            <div className="mb-2 text-xs text-muted-foreground">
                                By {child.user?.name} •{' '}
                                {new Date(child.created_at).toLocaleDateString()}
                            </div>
                            <Link
                                href={route('estimates.show', child.id)}
                                className="text-xs text-primary hover:underline"
                            >
                                View Detailed Estimate →
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
