import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export default function Dashboard({ recentlyEdited, assignedEstimates }) {
    const hasRecentlyEdited = recentlyEdited && recentlyEdited.length > 0;
    const hasAssignedEstimates = assignedEstimates && assignedEstimates.length > 0;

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
                                                    {new Date(estimate.pivot?.assigned_at).toLocaleDateString()}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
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
