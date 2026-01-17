import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Textarea } from '@/components/ui/textarea';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useMemo, useEffect } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import axios from 'axios';
import { cn } from '@/lib/utils';

export default function Show({ auth, estimate: initialEstimate, isAdmin }) {
    const queryClient = useQueryClient();
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

    const { data: pollData } = useQuery({
        queryKey: ['estimate', initialEstimate.id],
        queryFn: async () => {
            const response = await axios.get(route('estimates.api.show', initialEstimate.id));
            return response.data.estimate;
        },
        initialData: initialEstimate,
        refetchInterval: 3000,
    });

    const estimate = pollData;

    const rowForm = useForm({
        estimate_id: estimate.id,
        title: '',
        description: '',
    });

    const finalizeForm = useForm({
        status: 'finalized',
    });

    const undoFinalizeForm = useForm({
        status: 'draft',
    });

    const stats = useMemo(() => {
        let totalMeanHours = 0;
        const rowStats = estimate.rows.map(row => {
            const inputs = row.inputs || [];
            const count = inputs.length;
            const sum = inputs.reduce((acc, input) => acc + parseFloat(input.hours), 0);
            const mean = count > 0 ? sum / count : 0;
            const avgConfidence = count > 0 ? inputs.reduce((acc, input) => acc + input.confidence, 0) / count : 0;
            
            totalMeanHours += mean;

            return {
                id: row.id,
                mean,
                avgConfidence,
                count
            };
        });

        const bufferedHours = totalMeanHours * estimate.buffer_factor;
        const totalCost = bufferedHours * parseFloat(estimate.hourly_rate);

        return {
            rowStats,
            totalMeanHours,
            bufferedHours,
            totalCost
        };
    }, [estimate]);

    const submitRow = (e) => {
        e.preventDefault();
        rowForm.post(route('rows.store'), {
            onSuccess: () => {
                rowForm.reset();
                setIsTaskModalOpen(false);
                queryClient.invalidateQueries(['estimate', estimate.id]);
            },
        });
    };

    const handleFinalize = () => {
        if (confirm('Are you sure you want to finalize this estimate? It will be locked for all members.')) {
            finalizeForm.patch(route('estimates.update', estimate.id), {
                onSuccess: () => queryClient.invalidateQueries(['estimate', estimate.id])
            });
        }
    };

    const handleUndoFinalize = () => {
        if (confirm('Are you sure you want to unlock this estimate? It will be editable again.')) {
            undoFinalizeForm.patch(route('estimates.update', estimate.id), {
                onSuccess: () => queryClient.invalidateQueries(['estimate', estimate.id])
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-semibold leading-tight text-foreground">
                                {estimate.title}
                            </h2>
                            <Badge variant={estimate.status === 'finalized' ? 'default' : 'secondary'}>
                                {estimate.status.toUpperCase()}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">Client: {estimate.client_name}</p>
                    </div>
                    {isAdmin && (
                        estimate.status === 'draft' ? (
                            <Button variant="outline" onClick={handleFinalize} disabled={finalizeForm.processing}>
                                Finalize & Lock
                            </Button>
                        ) : (
                            <Button variant="outline" onClick={handleUndoFinalize} disabled={undoFinalizeForm.processing}>
                                Unlock Estimate
                            </Button>
                        )
                    )}
                </div>
            }
        >
            <Head title={`Estimate - ${estimate.title}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card className="bg-card border-border">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Base Hours</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-foreground">{stats.totalMeanHours.toFixed(1)}h</div>
                            </CardContent>
                        </Card>
                        <Card className="bg-card border-border">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Buffer ({estimate.buffer_factor}x)</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-foreground">{stats.bufferedHours.toFixed(1)}h</div>
                            </CardContent>
                        </Card>
                        <Card className="bg-card border-border">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Hourly Rate</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-foreground">${parseFloat(estimate.hourly_rate).toFixed(0)}</div>
                            </CardContent>
                        </Card>
                        <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase">Total Quote</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">${stats.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="bg-card overflow-hidden shadow-sm sm:rounded-lg p-6 border border-border">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-medium">Tasks & Calculations</h3>
                            {estimate.status === 'draft' && (
                                <Dialog open={isTaskModalOpen} onOpenChange={setIsTaskModalOpen}>
                                    <DialogTrigger asChild>
                                        <Button size="sm">Add Task</Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <form onSubmit={submitRow}>
                                            <DialogHeader>
                                                <DialogTitle>Add New Task</DialogTitle>
                                                <DialogDescription>Add a task to the estimate skeleton.</DialogDescription>
                                            </DialogHeader>
                                            <div className="grid gap-4 py-4">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="row-title">Task Title</Label>
                                                    <Input
                                                        id="row-title"
                                                        value={rowForm.data.title}
                                                        onChange={(e) => rowForm.setData('title', e.target.value)}
                                                        required
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="row-desc">Description (Optional)</Label>
                                                    <Textarea
                                                        id="row-desc"
                                                        value={rowForm.data.description}
                                                        onChange={(e) => rowForm.setData('description', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <Button type="submit" disabled={rowForm.processing}>Add Task</Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            )}
                        </div>

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[300px]">Task</TableHead>
                                    <TableHead>Your Input</TableHead>
                                    <TableHead>Team Mean</TableHead>
                                    <TableHead>Team Confidence</TableHead>
                                    <TableHead>Team</TableHead>
                                    {estimate.status === 'draft' && <TableHead className="text-right">Actions</TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {estimate.rows.map((row) => (
                                    <RowItem 
                                        key={row.id} 
                                        row={row} 
                                        estimateStatus={estimate.status} 
                                        userId={auth.user.id}
                                        stats={stats.rowStats.find(s => s.id === row.id)}
                                    />
                                ))}
                                {estimate.rows.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={estimate.status === 'draft' ? 6 : 5} className="text-center py-12 text-gray-500">
                                            No tasks added yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

function RowItem({ row, estimateStatus, userId, stats }) {
    const queryClient = useQueryClient();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const userPrevInput = row.inputs.find(i => i.user_id === userId);
    
    const { data, setData, post, patch, delete: destroy, processing } = useForm({
        estimate_row_id: row.id,
        hours: userPrevInput?.hours || '',
        confidence: userPrevInput?.confidence || 4, // Default to 4/5
        title: row.title,
        description: row.description || '',
    });

    const submitInput = (newConfidence) => {
        const confidenceToSubmit = newConfidence !== undefined ? newConfidence : data.confidence;
        if (data.hours === '' || data.hours === null) return;
        
        // We use post but Laravel's updateOrCreate will handle it
        axios.post(route('inputs.store'), {
            estimate_row_id: row.id,
            hours: data.hours,
            confidence: confidenceToSubmit
        }).then(() => {
            queryClient.invalidateQueries(['estimate', row.estimate_id]);
        });
    };

    const handleUpdateRow = (e) => {
        e.preventDefault();
        patch(route('rows.update', row.id), {
            preserveScroll: true,
            onSuccess: () => {
                setIsEditModalOpen(false);
                queryClient.invalidateQueries(['estimate', row.estimate_id]);
            }
        });
    };

    const handleDelete = () => {
        if (confirm('Delete this task?')) {
            destroy(route('rows.destroy', row.id), {
                preserveScroll: true,
                onSuccess: () => queryClient.invalidateQueries(['estimate', row.estimate_id])
            });
        }
    };

    const isHighRisk = stats.avgConfidence <= 2 && stats.count > 0;

    return (
        <TableRow className={isHighRisk ? 'bg-destructive/10' : ''}>
            <TableCell>
                <div className="font-medium text-sm text-foreground">{row.title}</div>
                <div className="text-[11px] text-muted-foreground whitespace-pre-wrap max-w-[250px]">{row.description}</div>
            </TableCell>
            <TableCell>
                {estimateStatus === 'draft' ? (
                    <div className="flex items-center gap-3">
                        <Input 
                            className="w-20 h-8 text-sm hide-spinner" 
                            type="number" 
                            step="0.5"
                            placeholder="Hours"
                            value={data.hours}
                            onChange={e => setData('hours', e.target.value)}
                            onBlur={() => submitInput()}
                        />
                        <div className="flex flex-col gap-1">
                            <span className="text-[9px] text-muted-foreground uppercase font-bold">Confidence</span>
                            <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((val) => (
                                    <button
                                        key={val}
                                        type="button"
                                        onClick={() => {
                                            setData('confidence', val);
                                            submitInput(val);
                                        }}
                                        className={cn(
                                            "w-2.5 h-2.5 rounded-full border transition-all",
                                            val <= data.confidence
                                                ? "bg-primary border-primary"
                                                : "bg-transparent border-muted-foreground/40 hover:border-primary"
                                        )}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-sm font-medium">
                        {userPrevInput ? (
                            <div className="flex items-center gap-2">
                                <span>{parseFloat(userPrevInput.hours)}h</span>
                                <div className="flex gap-0.5">
                                    {[1, 2, 3, 4, 5].map((val) => (
                                        <div 
                                            key={val}
                                            className={cn(
                                                "w-1.5 h-1.5 rounded-full",
                                                val <= userPrevInput.confidence ? "bg-primary" : "bg-muted"
                                            )}
                                        />
                                    ))}
                                </div>
                            </div>
                        ) : '-'}
                    </div>
                )}
            </TableCell>
            <TableCell>
                <div className="font-bold text-sm">{stats.mean.toFixed(1)}h</div>
            </TableCell>
            <TableCell>
                <div className="flex flex-col gap-1">
                    <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((val) => (
                            <div 
                                key={val}
                                className={cn(
                                    "w-2 h-2 rounded-full",
                                    val <= Math.round(stats.avgConfidence) 
                                        ? (isHighRisk ? "bg-destructive" : "bg-primary") 
                                        : "bg-muted"
                                )}
                            />
                        ))}
                    </div>
                    {stats.count > 0 && (
                        <span className={cn("text-[9px] font-bold uppercase", isHighRisk ? "text-destructive" : "text-muted-foreground")}>
                            {isHighRisk ? "High Risk" : "Stable"}
                        </span>
                    )}
                </div>
            </TableCell>
            <TableCell>
                <TooltipProvider>
                    <div className="flex -space-x-1.5 overflow-hidden">
                        {row.inputs.map(input => (
                            <Tooltip key={input.id}>
                                <TooltipTrigger asChild>
                                    <div 
                                        className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-secondary border-2 border-background text-[10px] font-bold text-secondary-foreground cursor-help"
                                    >
                                        {input.user.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="text-xs font-bold">{input.user.name}</p>
                                    <p className="text-[10px]">{parseFloat(input.hours)}h ({input.confidence}/5 confidence)</p>
                                </TooltipContent>
                            </Tooltip>
                        ))}
                        {row.inputs.length === 0 && <span className="text-muted-foreground text-xs">-</span>}
                    </div>
                </TooltipProvider>
            </TableCell>

            <TableCell>
                {estimateStatus === 'draft' ? (
                    <div className="flex items-center gap-2">
                        <Input 
                            className="w-20 h-8 text-sm hide-spinner" 
                            type="number" 
                            step="0.5"
                            placeholder="Hours"
                            value={data.hours}
                            onChange={e => setData('hours', e.target.value)}
                            onBlur={submitInput}
                        />
                        <div className="flex flex-col">
                            <span className="text-[9px] text-gray-400 uppercase font-bold">Conf: {data.confidence}%</span>
                            <input 
                                type="range" 
                                min="1" 
                                max="100" 
                                className="w-20 h-1 accent-blue-600"
                                value={data.confidence}
                                onChange={e => setData('confidence', e.target.value)}
                                onMouseUp={submitInput}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="text-sm font-medium">{userPrevInput ? `${parseFloat(userPrevInput.hours)}h (${userPrevInput.confidence}%)` : '-'}</div>
                )}
            </TableCell>
            <TableCell>
                <div className="font-bold text-sm">{stats.mean.toFixed(1)}h</div>
            </TableCell>
            <TableCell>
                <Badge variant={isHighRisk ? 'destructive' : 'outline'} className="text-[10px]">
                    {stats.count > 0 ? `${stats.avgConfidence.toFixed(0)}%` : 'N/A'}
                </Badge>
            </TableCell>
            <TableCell>
                <TooltipProvider>
                    <div className="flex -space-x-1.5 overflow-hidden">
                        {row.inputs.map(input => (
                            <Tooltip key={input.id}>
                                <TooltipTrigger asChild>
                                    <div 
                                        className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-secondary border-2 border-background text-[10px] font-bold text-secondary-foreground cursor-help"
                                    >
                                        {input.user.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="text-xs font-bold">{input.user.name}</p>
                                    <p className="text-[10px]">{parseFloat(input.hours)}h at {input.confidence}% confidence</p>
                                </TooltipContent>
                            </Tooltip>
                        ))}
                        {row.inputs.length === 0 && <span className="text-gray-300 text-xs">-</span>}
                    </div>
                </TooltipProvider>
            </TableCell>
            {estimateStatus === 'draft' && (
                <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                            <DialogTrigger asChild>
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-8 w-8 p-0"
                                >
                                    <Pencil className="h-4 w-4" />
                                    <span className="sr-only">Edit</span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <form onSubmit={handleUpdateRow}>
                                    <DialogHeader>
                                        <DialogTitle>Edit Task</DialogTitle>
                                        <DialogDescription>Update the task details.</DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor={`edit-title-${row.id}`}>Task Title</Label>
                                            <Input
                                                id={`edit-title-${row.id}`}
                                                value={data.title}
                                                onChange={(e) => setData('title', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="grid gap-2 text-left">
                                            <Label htmlFor={`edit-desc-${row.id}`}>Description (Optional)</Label>
                                            <Textarea
                                                id={`edit-desc-${row.id}`}
                                                value={data.description}
                                                onChange={(e) => setData('description', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit" disabled={processing}>Save Changes</Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-destructive hover:text-destructive h-8 w-8 p-0"
                            onClick={handleDelete}
                        >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Remove</span>
                        </Button>
                    </div>
                </TableCell>
            )}
        </TableRow>
    );
}
