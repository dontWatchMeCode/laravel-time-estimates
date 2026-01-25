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

export default function Dashboard({ recentlyEdited, assignedEstimates, teamActivities }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const hasRecentlyEdited = recentlyEdited && recentlyEdited.length > 0;
    const hasAssignedEstimates = assignedEstimates && assignedEstimates.length > 0;
    const hasTeamActivities = teamActivities && teamActivities.length > 0;
    const displayActivities = isExpanded ? teamActivities : teamActivities.slice(0, 20);
    const hasMoreActivities = teamActivities && teamActivities.length > 20;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-foreground">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="grid gap-6">
                        {hasAssignedEstimates && (
                            <div className="overflow-hidden bg-card shadow-sm sm:rounded-lg border border-border">
                                <div className="p-6 border-b border-border">
                                    <h3 className="text-lg font-semibold text-foreground">
                                        Assigned to You
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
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
                                                    <div className="flex gap-1 mt-1">
                                                        {estimate.tags && estimate.tags.map((tag) => (
                                                            <Badge key={tag.id} variant="secondary" className="text-xs">
                                                                {tag.name}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </TableCell>
                                                <TableCell>{estimate.user?.name}</TableCell>
                                                <TableCell>
                                                    <Badge variant={estimate.estimate_type === 'rough' ? 'secondary' : 'default'}>
                                                        {estimate.estimate_type}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {estimate.pivot?.assigned_at
                                                        ? new Date(estimate.pivot.assigned_at).toLocaleDateString()
                                                        : '-'}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {hasRecentlyEdited && (
                            <div className="overflow-hidden bg-card shadow-sm sm:rounded-lg border border-border">
                                <div className="p-6 border-b border-border">
                                    <h3 className="text-lg font-semibold text-foreground">
                                        Recently Edited
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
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
                                                    <div className="flex gap-1 mt-1">
                                                        {estimate.tags && estimate.tags.map((tag) => (
                                                            <Badge key={tag.id} variant="secondary" className="text-xs">
                                                                {tag.name}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </TableCell>
                                                <TableCell>{estimate.client_name}</TableCell>
                                                <TableCell>
                                                    <Badge variant={estimate.estimate_type === 'rough' ? 'secondary' : 'default'}>
                                                        {estimate.estimate_type}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {new Date(estimate.updated_at).toLocaleDateString()}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {hasTeamActivities && (
                            <div className="overflow-hidden bg-card shadow-sm sm:rounded-lg border border-border">
                                <div className="p-6 border-b border-border">
                                    <h3 className="text-lg font-semibold text-foreground">
                                        Team Activity
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Recent changes across all estimates
                                    </p>
                                </div>
                                <div className="divide-y divide-border">
                                    {displayActivities.map((activity) => (
                                        <div key={activity.id} className="p-4 hover:bg-muted/50 transition-colors">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm text-foreground mb-1">
                                                        {getActivityMessage(activity)}
                                                    </p>
                                                    <div className="text-xs text-muted-foreground flex items-center gap-2">
                                                        <span>{getSubjectLink(activity)}</span>
                                                        <span>•</span>
                                                        <span>{new Date(activity.created_at).toLocaleDateString()}</span>
                                                        <span>•</span>
                                                        <span>{new Date(activity.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                    </div>
                                                </div>
                                                {activity.user && (
                                                    <div className="flex-shrink-0">
                                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                                                            {activity.user.name
                                                                .split(' ')
                                                                .map(n => n[0])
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
                                    <div className="p-4 border-t border-border">
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => setIsExpanded(!isExpanded)}
                                        >
                                            {isExpanded ? 'Show less' : `Show all (${teamActivities.length})`}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}

                        {!hasRecentlyEdited && !hasAssignedEstimates && (
                            <div className="overflow-hidden bg-card shadow-sm sm:rounded-lg border border-border">
                                <div className="p-12 text-center">
                                    <h3 className="text-lg font-semibold text-foreground mb-2">
                                        Welcome to your dashboard
                                    </h3>
                                    <p className="text-muted-foreground">
                                        Get started by creating your first estimate or asking your team to assign you to one.
                                    </p>
                                    <Link
                                        href={route('estimates.index')}
                                        className="inline-block mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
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
