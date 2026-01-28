/** @import {ReactNode} from 'react' */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useState } from 'react';

/**
 * @typedef {Object} Activity
 * @property {string} activity_type
 * @property {{name: string} | null} user
 * @property {Record<string, any>} metadata
 * @property {string} created_at
 * @property {number} id
 * @property {string} title
 * @property {string} client_name
 * @property {string} status
 * @property {string} estimate_type
 * @property {Array<any>} tags
 * @property {string} updated_at
 * @property {{role: string, assigned_at: string}} pivot
 * @property {string} subject_type
 * @property {Estimate} subject
 */

/**
 * @typedef {Object} Estimate
 * @property {number} id
 * @property {string} title
 * @property {string} client_name
 * @property {string} status
 * @property {Array<any>} tags
 * @property {string} estimate_type
 * @property {{role: string, assigned_at: string}} pivot
 * @property {{name: string}} user
 */

/**
 * @typedef {Object} DashboardProps
 * @property {Array<Activity>} recentlyEdited
 * @property {Array<Estimate>} assignedEstimates
 * @property {Array<Activity>} teamActivities
 */

/**
 * Get activity message from activity data.
 * @param {Activity} activity
 * @returns {string}
 */
function getActivityMessage(activity) {
    const type = activity.activity_type;
    const user = activity.user?.name || 'Unknown user';
    const metadata = activity.metadata || {};

    switch (type) {
        case 'created_estimate':
            return `${user} created estimate "${metadata.title}"`;
        case 'deleted_estimate':
            return `${user} deleted estimate "${metadata.title}"`;
        case 'duplicated_estimate':
            return `${user} duplicated "${metadata.from_estimate_title}" to "${metadata.to_estimate_title}"`;
        case 'changed_estimate_status':
            return `${user} changed estimate status to ${metadata.to}`;
        case 'imported_rows':
            return `${user} imported ${metadata.row_count} rows from "${metadata.from_estimate_title}"`;
        case 'assigned_user':
            return `${user} assigned ${metadata.assigned_user_name} to estimate`;
        case 'unassigned_user':
            return `${user} unassigned ${metadata.unassigned_user_name} from estimate`;
        case 'created_row':
            return `${user} added row "${metadata.row_title}" to "${metadata.estimate_title}"`;
        case 'updated_row':
            return `${user} updated row "${metadata.row_title}"`;
        case 'deleted_row':
            return `${user} deleted row "${metadata.row_title}"`;
        default:
            return `${user} performed an action`;
    }
}

/**
 * Get subject link for activity.
 * @param {Activity} activity
 * @returns {ReactNode | null}
 */
function getSubjectLink(activity) {
    if (activity.subject_type === 'App\\Models\\Estimate') {
        if (!activity.subject) return null;

        return (
            <Link
                href={route('estimates.show', activity.subject.id)}
                className="font-medium text-primary hover:underline"
            >
                {activity.subject.title}
            </Link>
        );
    }

    if (activity.subject_type === 'App\\Models\\EstimateRow') {
        const estimateId = activity.metadata?.estimate_id;
        const estimateTitle = activity.metadata?.estimate_title || 'Estimate';

        if (!estimateId) {
            return <span className="text-muted-foreground">{estimateTitle}</span>;
        }

        return (
            <span className="text-muted-foreground">
                "{activity.subject?.title || activity.metadata?.row_title}" in{' '}
                <Link
                    href={route('estimates.show', estimateId)}
                    className="font-medium text-primary hover:underline"
                >
                    {estimateTitle}
                </Link>
            </span>
        );
    }

    return null;
}

/**
 * Dashboard page component.
 * @param {DashboardProps} props
 */
export default function Dashboard({ recentlyEdited, assignedEstimates, teamActivities }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const hasRecentlyEdited = recentlyEdited && recentlyEdited.length > 0;
    const hasAssignedEstimates = assignedEstimates && assignedEstimates.length > 0;
    const hasTeamActivities = teamActivities && teamActivities.length > 0;
    const displayActivities = isExpanded ? teamActivities : teamActivities.slice(0, 5);
    const hasMoreActivities = teamActivities && teamActivities.length > 5;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-foreground">Dashboard</h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="grid gap-6">
                        {hasAssignedEstimates && (
                            <div className="overflow-hidden border border-border bg-card shadow-sm sm:rounded-lg">
                                <div className="border-b border-border p-6">
                                    <h3 className="text-lg font-semibold text-foreground">
                                        Assigned to You
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Estimates where you're part of the team
                                    </p>
                                </div>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Title</TableHead>
                                            <TableHead>Owner</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Assigned</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {assignedEstimates.map((estimate) => (
                                            <TableRow key={estimate.id}>
                                                <TableCell>
                                                    <Link
                                                        href={route('estimates.show', estimate.id)}
                                                        className="font-medium text-primary hover:underline"
                                                    >
                                                        {estimate.title}
                                                    </Link>
                                                    <div className="mt-1 flex gap-1">
                                                        {estimate.tags &&
                                                            estimate.tags.map((tag) => (
                                                                <Badge
                                                                    key={tag.id}
                                                                    variant="secondary"
                                                                    className="text-xs"
                                                                >
                                                                    {tag.name}
                                                                </Badge>
                                                            ))}
                                                    </div>
                                                </TableCell>
                                                <TableCell>{estimate.user?.name}</TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            estimate.estimate_type === 'rough'
                                                                ? 'secondary'
                                                                : 'default'
                                                        }
                                                        className="text-xs"
                                                    >
                                                        {estimate.estimate_type}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {estimate.pivot?.assigned_at
                                                        ? new Date(
                                                              estimate.pivot.assigned_at
                                                          ).toLocaleDateString()
                                                        : '-'}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {hasRecentlyEdited && (
                            <div className="overflow-hidden border border-border bg-card shadow-sm sm:rounded-lg">
                                <div className="border-b border-border p-6">
                                    <h3 className="text-lg font-semibold text-foreground">
                                        Recently Edited
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Estimates you've recently worked on
                                    </p>
                                </div>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Title</TableHead>
                                            <TableHead>Client</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Updated</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {recentlyEdited.map((estimate) => (
                                            <TableRow key={estimate.id}>
                                                <TableCell>
                                                    <Link
                                                        href={route('estimates.show', estimate.id)}
                                                        className="font-medium text-primary hover:underline"
                                                    >
                                                        {estimate.title}
                                                    </Link>
                                                    <div className="mt-1 flex gap-1">
                                                        {estimate.tags &&
                                                            estimate.tags.map((tag) => (
                                                                <Badge
                                                                    key={tag.id}
                                                                    variant="secondary"
                                                                    className="text-xs"
                                                                >
                                                                    {tag.name}
                                                                </Badge>
                                                            ))}
                                                    </div>
                                                </TableCell>
                                                <TableCell>{estimate.client_name}</TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            estimate.estimate_type === 'rough'
                                                                ? 'secondary'
                                                                : 'default'
                                                        }
                                                        className="text-xs"
                                                    >
                                                        {estimate.estimate_type}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {new Date(
                                                        estimate.updated_at
                                                    ).toLocaleDateString()}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {!hasRecentlyEdited && !hasAssignedEstimates && hasTeamActivities && (
                            <div className="overflow-hidden border border-border bg-card shadow-sm sm:rounded-lg">
                                <div className="p-12 text-center">
                                    <h3 className="mb-2 text-lg font-semibold text-foreground">
                                        Welcome to your dashboard
                                    </h3>
                                    <p className="text-muted-foreground">
                                        Get started by creating your first estimate or asking your
                                        team to assign you to one.
                                    </p>
                                    <Link
                                        href={route('estimates.index')}
                                        className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground transition-colors hover:bg-primary/90"
                                    >
                                        View Estimates
                                    </Link>
                                </div>
                            </div>
                        )}

                        {hasTeamActivities && (
                            <div className="overflow-hidden border border-border bg-card shadow-sm sm:rounded-lg">
                                <div className="border-b border-border p-6">
                                    <h3 className="text-lg font-semibold text-foreground">
                                        Team Activity
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Recent changes across all estimates
                                    </p>
                                </div>
                                <div className="divide-y divide-border">
                                    {displayActivities.map((activity) => (
                                        <div
                                            key={activity.id}
                                            className="p-4 transition-colors hover:bg-muted/50"
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="min-w-0 flex-1">
                                                    <p className="mb-1 text-sm text-foreground">
                                                        {getActivityMessage(activity)}
                                                    </p>
                                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                        <span>{getSubjectLink(activity)}</span>
                                                        <span>•</span>
                                                        <span>
                                                            {new Date(
                                                                activity.created_at
                                                            ).toLocaleDateString()}
                                                        </span>
                                                        <span>•</span>
                                                        <span>
                                                            {new Date(
                                                                activity.created_at
                                                            ).toLocaleTimeString([], {
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                            })}
                                                        </span>
                                                    </div>
                                                </div>
                                                {activity.user && (
                                                    <div className="flex-shrink-0">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                                                            {activity.user.name
                                                                .split(' ')
                                                                .map((n) => n[0])
                                                                .join('')
                                                                .toUpperCase()
                                                                .slice(0, 2)}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {hasMoreActivities && (
                                    <div className="border-t border-border p-4">
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => setIsExpanded(!isExpanded)}
                                        >
                                            {isExpanded
                                                ? 'Show less'
                                                : `Show all (${teamActivities.length})`}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}

                        {!hasRecentlyEdited && !hasAssignedEstimates && !hasTeamActivities && (
                            <div className="overflow-hidden border border-border bg-card shadow-sm sm:rounded-lg">
                                <div className="p-12 text-center">
                                    <h3 className="mb-2 text-lg font-semibold text-foreground">
                                        Welcome to your dashboard
                                    </h3>
                                    <p className="text-muted-foreground">
                                        Get started by creating your first estimate or asking your
                                        team to assign you to one.
                                    </p>
                                    <Link
                                        href={route('estimates.index')}
                                        className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground transition-colors hover:bg-primary/90"
                                    >
                                        View Estimates
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
