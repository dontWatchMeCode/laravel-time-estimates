import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useQuery } from '@tanstack/react-query';
import { useState, useMemo, useEffect } from 'react';
import axios from 'axios';

export default function Show({ auth, estimate: initialEstimate, isAdmin }) {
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
            },
        });
    };

    const handleFinalize = () => {
        if (confirm('Are you sure you want to finalize this estimate? It will be locked for all members.')) {
            finalizeForm.patch(route('estimates.update', estimate.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-semibold leading-tight text-gray-800">
                                {estimate.title}
                            </h2>
                            <Badge variant={estimate.status === 'finalized' ? 'default' : 'secondary'}>
                                {estimate.status.toUpperCase()}
                            </Badge>
                        </div>
                        <p className="text-sm text-gray-500">Client: {estimate.client_name}</p>
                    </div>
                    {isAdmin && estimate.status === 'draft' && (
                        <Button variant="outline" onClick={handleFinalize} disabled={finalizeForm.processing}>
                            Finalize & Lock
                        </Button>
                    )}
                </div>
            }
        >
            <Head title={`Estimate - ${estimate.title}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-medium text-gray-500 uppercase">Base Hours</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.totalMeanHours.toFixed(1)}h</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-medium text-gray-500 uppercase">Buffer ({estimate.buffer_factor}x)</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.bufferedHours.toFixed(1)}h</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-medium text-gray-500 uppercase">Hourly Rate</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">${parseFloat(estimate.hourly_rate).toFixed(0)}</div>
                            </CardContent>
                        </Card>
                        <Card className="bg-blue-50 border-blue-200">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs font-medium text-blue-600 uppercase">Total Quote</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-blue-700">${stats.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-medium">Tasks & Calculations</h3>
                            {estimate.status === 'draft' && (
                                <Dialog>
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
                                                    <Input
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
                                    <TableHead>Avg. Confidence</TableHead>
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
    const userPrevInput = row.inputs.find(i => i.user_id === userId);
    
    const { data, setData, post, delete: destroy } = useForm({
        estimate_row_id: row.id,
        hours: userPrevInput?.hours || '',
        confidence: userPrevInput?.confidence || 80,
    });

    const submitInput = () => {
        if (data.hours === '' || data.hours === null) return;
        post(route('inputs.store'), {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleDelete = () => {
        if (confirm('Delete this task?')) {
            destroy(route('rows.destroy', row.id), {
                preserveScroll: true,
            });
        }
    };

    const isHighRisk = stats.avgConfidence < 50 && stats.count > 0;

    return (
        <TableRow className={isHighRisk ? 'bg-red-50/50' : ''}>
            <TableCell>
                <div className="font-medium text-sm">{row.title}</div>
                <div className="text-[11px] text-gray-500 truncate max-w-[250px]">{row.description}</div>
            </TableCell>
            <TableCell>
                {estimateStatus === 'draft' ? (
                    <div className="flex items-center gap-2">
                        <Input 
                            className="w-20 h-8 text-sm" 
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
                <div className="flex -space-x-1.5 overflow-hidden">
                    {row.inputs.map(input => (
                        <div 
                            key={input.id} 
                            className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 border-2 border-white text-[10px] font-bold text-slate-600"
                            title={`${input.user.name}: ${parseFloat(input.hours)}h (${input.confidence}%)`}
                        >
                            {input.user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                    ))}
                    {row.inputs.length === 0 && <span className="text-gray-300 text-xs">-</span>}
                </div>
            </TableCell>
            {estimateStatus === 'draft' && (
                <TableCell className="text-right">
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-red-500 hover:text-red-700 h-8 px-2"
                        onClick={handleDelete}
                    >
                        Remove
                    </Button>
                </TableCell>
            )}
        </TableRow>
    );
}
