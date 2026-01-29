import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { useQueryClient } from '@tanstack/react-query';
import { router } from '@inertiajs/react';
import { Reorder, useDragControls } from 'framer-motion';
import axios from 'axios';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
    Pencil,
    Trash2,
    RotateCcw,
    GripVertical,
    ChevronDown,
    Check,
    Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @typedef {Object} RowStats
 * @property {number} id
 * @property {number} mean
 * @property {number} avgConfidence
 * @property {number} count
 * @property {number} totalActualCount
 */

/**
 * @typedef {Object} Props
 * @property {{
 *   id: number;
 *   title: string;
 *   description: string | null;
 *   order: number;
 *   is_suggested: boolean;
 *   estimate_id: number;
 *   inputs: Array<any>;
 * }} row
 * @property {string} estimateStatus
 * @property {number} userId
 * @property {RowStats} stats
 * @property {boolean} isBlind
 * @property {boolean} canInputOnEstimate
 * @property {(rowId: number) => void} onConfirmRow
 * @property {{
 *   showConfirm: (title: string, message: string, onConfirm: () => void) => void;
 *   showAlert: (title: string, message: string) => void;
 *   closeConfirm: () => void;
 *   closeAlert: () => void;
 * }} showConfirm
 */

/**
 * Single row item in the estimate tasks table.
 * @param {any} props
 */
export function RowItem({
    row,
    estimateStatus,
    userId,
    stats,
    isBlind,
    canInputOnEstimate,
    onConfirmRow,
    showConfirm,
}) {
    const queryClient = useQueryClient();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const dragControls = useDragControls();
    const userPrevInput = row.inputs.find((/** @type {any} */ i) => i.user_id === userId);

    const {
        data,
        setData,
        patch,
        delete: destroy,
        processing,
    } = useForm({
        estimate_row_id: row.id,
        hours: userPrevInput?.hours || '',
        hours_from: userPrevInput?.hours_from || '',
        hours_to: userPrevInput?.hours_to || '',
        unit: userPrevInput?.unit || 'hour',
        is_range: userPrevInput?.is_range || false,
        confidence: userPrevInput?.confidence || 4,
        title: row.title,
        description: row.description || '',
    });

    const submitInput = (updates = {}) => {
        const payload = {
            estimate_row_id: row.id,
            hours: data.hours,
            hours_from: data.hours_from,
            hours_to: data.hours_to,
            unit: data.unit,
            is_range: data.is_range,
            confidence: data.confidence,
            ...updates,
        };

        if (payload.hours_from) {
            payload.hours_from = Math.round(parseFloat(payload.hours_from) * 10) / 10;
        }
        if (payload.hours_to) {
            payload.hours_to = Math.round(parseFloat(payload.hours_to) * 10) / 10;
        }

        if (!payload.is_range && (payload.hours_from === '' || payload.hours_from === null)) return;
        if (payload.is_range && (payload.hours_from === '' || payload.hours_to === '')) return;

        axios.post(route('inputs.store'), payload).then(() => {
            setData((prev) => ({
                ...prev,
                hours_from: payload.hours_from,
                hours_to: payload.hours_to,
                ...updates,
            }));
            queryClient.invalidateQueries({ queryKey: ['estimate', row.estimate_id] });
        });
    };

    const handleRemoveEstimate = () => {
        showConfirm('Remove Estimate', 'Remove your estimate for this task?', () => {
            router.delete(route('inputs.destroy', row.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setData({
                        ...data,
                        hours: '',
                        hours_from: '',
                        hours_to: '',
                        confidence: 4,
                    });
                    queryClient.invalidateQueries({ queryKey: ['estimate', row.estimate_id] });
                },
            });
        });
    };

    /**
     * @param {import('react').FormEvent<HTMLFormElement>} e
     */
    const handleUpdateRow = (e) => {
        e.preventDefault();
        patch(route('rows.update', row.id), {
            preserveScroll: true,
            onSuccess: () => {
                setIsEditModalOpen(false);
                queryClient.invalidateQueries({ queryKey: ['estimate', row.estimate_id] });
            },
        });
    };

    const handleDelete = () => {
        showConfirm('Delete Task', 'Delete this task?', () => {
            const previousData = queryClient.getQueryData(['estimate', row.estimate_id]);

            queryClient.setQueryData(['estimate', row.estimate_id], (/** @type {any} */ old) => ({
                ...old,
                rows: old.rows.filter((/** @type {any} */ r) => r.id !== row.id),
            }));

            destroy(route('rows.destroy', row.id), {
                preserveScroll: true,
                onSuccess: () => queryClient.invalidateQueries({ queryKey: ['estimate', row.estimate_id] }),
                onError: () =>
                    queryClient.setQueryData(['estimate', row.estimate_id], previousData),
            });
        });
    };

    const isHighRisk = stats.avgConfidence <= 2 && stats.count > 0;

    const gridCols =
        estimateStatus === 'draft'
            ? 'grid-cols-[minmax(200px,2fr)_220px_100px_120px_100px_100px]'
            : 'grid-cols-[minmax(200px,2fr)_220px_100px_120px_100px]';

    const rowContent = (
        <>
            {/* Task */}
            <TaskCell
                row={row}
                estimateStatus={estimateStatus}
                onEditClick={() => setIsEditModalOpen(true)}
            />
            {/* Your Input */}
            <InputCell
                data={data}
                setData={setData}
                userPrevInput={userPrevInput}
                estimateStatus={estimateStatus}
                canInputOnEstimate={canInputOnEstimate}
                onSubmitInput={submitInput}
            />
            {/* Team Mean */}
            <TeamMeanCell stats={stats} isBlind={isBlind} />
            {/* Team Confidence */}
            <TeamConfidenceCell stats={stats} isBlind={isBlind} isHighRisk={isHighRisk} />
            {/* Team */}
            <TeamAvatarsCell row={row} isBlind={isBlind} userId={userId} />
            {/* Actions */}
            {estimateStatus === 'draft' && (
                <ActionsCell
                    row={row}
                    data={data}
                    setData={setData}
                    processing={processing}
                    userPrevInput={userPrevInput}
                    isEditModalOpen={isEditModalOpen}
                    setIsEditModalOpen={setIsEditModalOpen}
                    onUpdateRow={handleUpdateRow}
                    onDelete={handleDelete}
                    onRemoveEstimate={handleRemoveEstimate}
                    onConfirmRow={onConfirmRow}
                    dragControls={dragControls}
                />
            )}
        </>
    );

    const rowClasses = cn(
        'grid border-b select-none',
        gridCols,
        !isDragging && 'hover:bg-muted/50',
        isDragging && 'bg-muted shadow-lg z-50',
        isHighRisk && 'bg-destructive/5',
        row.is_suggested && 'bg-yellow-50 dark:bg-yellow-950/20'
    );

    if (estimateStatus === 'draft') {
        return (
            <Reorder.Item
                value={row}
                dragListener={false}
                dragControls={dragControls}
                onDragStart={() => setIsDragging(true)}
                onDragEnd={() => setIsDragging(false)}
                className={cn(rowClasses, !isDragging && 'bg-card')}
            >
                {rowContent}
            </Reorder.Item>
        );
    }

    return <div className={rowClasses}>{rowContent}</div>;
}

/**
 * @typedef {Object} TaskCellProps
 * @property {{
 *   id: number;
 *   title: string;
 *   description: string | null;
 *   is_suggested: boolean;
 * }} row
 * @property {string} estimateStatus
 * @property {() => void} onEditClick
 */

/**
 * Task cell showing title and description.
 * @param {TaskCellProps} props
 */
function TaskCell({ row, estimateStatus, onEditClick }) {
    return (
        <div
            className={cn(
                'flex flex-col justify-center p-2',
                estimateStatus === 'draft' &&
                    'cursor-pointer transition-colors hover:bg-secondary/20'
            )}
            onClick={() => estimateStatus === 'draft' && onEditClick()}
        >
            <div className="flex items-center gap-2">
                {row.is_suggested && (
                    <Sparkles className="h-3 w-3 text-yellow-600 dark:text-yellow-400" />
                )}
                <div className="text-sm font-medium text-foreground">{row.title}</div>
            </div>
            <div className="max-w-[300px] whitespace-pre-wrap text-[11px] text-muted-foreground">
                {row.description}
            </div>
            {row.is_suggested && (
                <div className="mt-1 text-[10px] font-medium text-yellow-700 dark:text-yellow-400">
                    Suggested from similar project
                </div>
            )}
        </div>
    );
}

/**
 * @typedef {Object} InputCellProps
 * @property {{
 *   hours: string;
 *   hours_from: string;
 *   hours_to: string;
 *   unit: string;
 *   is_range: boolean;
 *   confidence: number;
 * }} data
 * @property {(key: string, value: unknown) => void} setData
 * @property {{
 *   hours?: string;
 *   hours_from?: string;
 *   hours_to?: string;
 *   unit?: string;
 *   is_range?: boolean;
 *   confidence?: number;
 * } | undefined} userPrevInput
 * @property {string} estimateStatus
 * @property {boolean} canInputOnEstimate
 * @property {(updates?: object) => void} onSubmitInput
 */

/**
 * Input cell for user's estimate.
 * @param {InputCellProps} props
 */
function InputCell({
    data,
    setData,
    userPrevInput,
    estimateStatus,
    canInputOnEstimate,
    onSubmitInput,
}) {
    if (estimateStatus !== 'draft' || !canInputOnEstimate) {
        return (
            <div className="flex items-center p-2">
                <div className="text-sm font-medium">
                    {userPrevInput ? (
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <span>
                                    {userPrevInput.is_range
                                        ? `${parseFloat(userPrevInput.hours_from ?? '0').toFixed(1)}-${parseFloat(userPrevInput.hours_to ?? '0').toFixed(1)}${userPrevInput.unit === 'hour' ? 'h' : 'd'}`
                                        : `${parseFloat(userPrevInput.hours_from ?? '0').toFixed(1)}${userPrevInput.unit === 'hour' ? 'h' : 'd'}`}
                                </span>
                                <div className="flex gap-0.5">
                                    {[1, 2, 3, 4, 5].map((val) => (
                                        <div
                                            key={val}
                                            className={cn(
                                                'h-1.5 w-1.5 rounded-full',
                                                val <= (userPrevInput?.confidence ?? 0)
                                                    ? 'bg-primary'
                                                    : 'bg-muted'
                                            )}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        '-'
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center p-2">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    {data.is_range ? (
                        <div className="flex items-center gap-1">
                            <Input
                                className="hide-spinner h-8 w-12 p-1 text-center text-xs"
                                type="number"
                                step="0.1"
                                placeholder="Min"
                                value={data.hours_from}
                                onChange={(e) => setData('hours_from', e.target.value)}
                                onBlur={() => onSubmitInput()}
                            />
                            <span className="text-[10px] text-muted-foreground">-</span>
                            <Input
                                className="hide-spinner h-8 w-12 p-1 text-center text-xs"
                                type="number"
                                step="0.1"
                                placeholder="Max"
                                value={data.hours_to}
                                onChange={(e) => setData('hours_to', e.target.value)}
                                onBlur={() => onSubmitInput()}
                            />
                        </div>
                    ) : (
                        <Input
                            className="hide-spinner h-8 w-14 p-1 text-center text-sm"
                            type="number"
                            step="0.1"
                            placeholder={data.unit === 'hour' ? 'H' : 'D'}
                            value={data.hours_from}
                            onChange={(e) => setData('hours_from', e.target.value)}
                            onBlur={() => onSubmitInput()}
                        />
                    )}

                    <span className="w-3 text-[10px] font-bold uppercase text-muted-foreground">
                        {data.unit === 'hour' ? 'h' : 'd'}
                    </span>

                    <InputOptionsPopover
                        data={data}
                        setData={setData}
                        onSubmitInput={onSubmitInput}
                    />
                </div>

                <ConfidenceSelector
                    value={data.confidence}
                    onChange={(val) => {
                        setData('confidence', val);
                        onSubmitInput({ confidence: val });
                    }}
                />
            </div>
        </div>
    );
}

/**
 * @typedef {Object} InputOptionsPopoverProps
 * @property {{
 *   hours: string;
 *   hours_from: string;
 *   hours_to: string;
 *   unit: string;
 *   is_range: boolean;
 *   confidence: number;
 * }} data
 * @property {(key: string, value: unknown) => void} setData
 * @property {(updates?: object) => void} onSubmitInput
 */

/**
 * Popover for input options (unit, mode).
 * @param {InputOptionsPopoverProps} props
 */
function InputOptionsPopover({ data, setData, onSubmitInput }) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-6 p-0">
                    <ChevronDown className="h-3 w-3" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-fit p-3" align="start">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase text-muted-foreground">
                            Unit
                        </Label>
                        <ToggleGroup
                            type="single"
                            size="sm"
                            value={data.unit}
                            onValueChange={(val) => {
                                if (val) {
                                    setData('unit', val);
                                    onSubmitInput({ unit: val });
                                }
                            }}
                            className="justify-start"
                        >
                            <ToggleGroupItem value="hour" className="h-7 px-2 text-[10px]">
                                Hours
                            </ToggleGroupItem>
                            <ToggleGroupItem value="day" className="h-7 px-2 text-[10px]">
                                Days
                            </ToggleGroupItem>
                        </ToggleGroup>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase text-muted-foreground">
                            Mode
                        </Label>
                        <ToggleGroup
                            type="single"
                            size="sm"
                            value={data.is_range ? 'range' : 'single'}
                            onValueChange={(val) => {
                                if (val) {
                                    const isRange = val === 'range';
                                    setData('is_range', isRange);
                                    onSubmitInput({ is_range: isRange });
                                }
                            }}
                            className="justify-start"
                        >
                            <ToggleGroupItem value="single" className="h-7 px-2 text-[10px]">
                                Single
                            </ToggleGroupItem>
                            <ToggleGroupItem value="range" className="h-7 px-2 text-[10px]">
                                Range
                            </ToggleGroupItem>
                        </ToggleGroup>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}

/**
 * @typedef {Object} ConfidenceSelectorProps
 * @property {number} value
 * @property {(val: number) => void} onChange
 */

/**
 * Confidence level selector.
 * @param {ConfidenceSelectorProps} props
 */
function ConfidenceSelector({ value, onChange }) {
    return (
        <div className="flex items-center gap-1">
            <TooltipProvider>
                {[1, 2, 3, 4, 5].map((val) => (
                    <Tooltip key={val}>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={() => onChange(val)}
                                className={cn(
                                    'h-2.5 w-2.5 rounded-full border transition-all',
                                    val <= value
                                        ? 'border-primary bg-primary'
                                        : 'border-muted-foreground/40 bg-transparent hover:border-primary'
                                )}
                            />
                        </TooltipTrigger>
                        <TooltipContent>
                            <p className="text-[10px] font-bold">
                                {val === 1 && 'Very Low Confidence'}
                                {val === 2 && 'Low Confidence'}
                                {val === 3 && 'Medium Confidence'}
                                {val === 4 && 'High Confidence'}
                                {val === 5 && 'Very High Confidence'}
                            </p>
                        </TooltipContent>
                    </Tooltip>
                ))}
            </TooltipProvider>
        </div>
    );
}

/**
 * @typedef {Object} TeamMeanCellProps
 * @property {RowStats} stats
 * @property {boolean} isBlind
 */

/**
 * Team mean hours cell.
 * @param {TeamMeanCellProps} props
 */
function TeamMeanCell({ stats, isBlind }) {
    return (
        <div className="flex items-center p-2">
            <div className="text-sm font-bold text-foreground">
                {isBlind ? (
                    <span className="font-normal italic text-muted-foreground">Hidden</span>
                ) : (
                    `${stats.mean.toFixed(1)}h`
                )}
            </div>
        </div>
    );
}

/**
 * @typedef {Object} TeamConfidenceCellProps
 * @property {RowStats} stats
 * @property {boolean} isBlind
 * @property {boolean} isHighRisk
 */

/**
 * Team confidence cell.
 * @param {TeamConfidenceCellProps} props
 */
function TeamConfidenceCell({ stats, isBlind, isHighRisk }) {
    if (isBlind) {
        return (
            <div className="flex items-center p-2">
                <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((val) => (
                        <div key={val} className="h-2 w-2 rounded-full bg-muted" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center p-2">
            <div className="flex flex-col gap-1">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="cursor-help">
                                <div className="flex gap-0.5">
                                    {[1, 2, 3, 4, 5].map((val) => (
                                        <div
                                            key={val}
                                            className={cn(
                                                'h-2 w-2 rounded-full',
                                                val <= Math.round(stats.avgConfidence)
                                                    ? isHighRisk
                                                        ? 'bg-destructive'
                                                        : 'bg-primary'
                                                    : 'bg-muted'
                                            )}
                                        />
                                    ))}
                                </div>
                                {stats.count > 0 && (
                                    <span
                                        className={cn(
                                            'text-[9px] font-bold uppercase',
                                            isHighRisk
                                                ? 'text-destructive'
                                                : 'text-muted-foreground'
                                        )}
                                    >
                                        {isHighRisk ? 'High Risk' : 'Stable'}
                                    </span>
                                )}
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p className="text-[10px] font-bold">
                                Team Confidence: {stats.avgConfidence.toFixed(1)} / 5
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                                Based on {stats.totalActualCount} response(s)
                            </p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
        </div>
    );
}

/**
 * @typedef {Object} TeamAvatarsCellProps
 * @property {{
 *   id: number;
 *   title: string;
 *   inputs: Array<{ id: number; user: { name: string }; hours?: string; hours_from?: string; hours_to?: string; unit?: string; is_range?: boolean; confidence?: number; }>;
 * }} row
 * @property {boolean} isBlind
 * @property {number} userId
 */

/**
 * Team avatars cell.
 * @param {TeamAvatarsCellProps} props
 */
function TeamAvatarsCell({ row, isBlind, userId }) {
    return (
        <div className="flex items-center p-2">
            <TooltipProvider>
                <div className="flex -space-x-1.5 overflow-hidden">
                    {row.inputs.map((input) => (
                        <Tooltip key={input.id}>
                            <TooltipTrigger asChild>
                                <div className="inline-flex h-6 w-6 cursor-help items-center justify-center rounded-full border-2 border-background bg-secondary text-[10px] font-bold text-secondary-foreground">
                                    {input.user.name
                                        .split(' ')
                                        .map((n) => n[0])
                                        .join('')}
                                </div>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="text-xs font-bold">{input.user.name}</p>
                                {(isBlind && /** @type {any} */ (input).user_id !== userId) ||
                                input.hours === undefined ? (
                                    <p className="text-[10px] italic text-muted-foreground">
                                        Hidden (Privacy mode active)
                                    </p>
                                ) : (
                                    <div className="text-[10px]">
                                        <p>
                                            {input.is_range
                                                ? `${parseFloat(input.hours_from ?? '0').toFixed(1)}-${parseFloat(input.hours_to ?? '0').toFixed(1)}${input.unit === 'hour' ? 'h' : 'd'}`
                                                : `${parseFloat(input.hours_from ?? '0').toFixed(1)}${input.unit === 'hour' ? 'h' : 'd'}`}
                                        </p>
                                        <p className="text-muted-foreground">
                                            ({input.confidence ?? 0}/5 confidence)
                                        </p>
                                    </div>
                                )}
                            </TooltipContent>
                        </Tooltip>
                    ))}
                    {row.inputs.length === 0 && (
                        <span className="text-xs text-muted-foreground">-</span>
                    )}
                </div>
            </TooltipProvider>
        </div>
    );
}

/**
 * @typedef {Object} ActionsCellProps
 * @property {{
 *   id: number;
 *   title: string;
 *   inputs: Array<any>;
 * }} row
 * @property {{
 *   hours: string;
 *   hours_from: string;
 *   hours_to: string;
 *   unit: string;
 *   is_range: boolean;
 *   confidence: number;
 *   title: string;
 *   description: string;
 * }} data
 * @property {(key: string, value: unknown) => void} setData
 * @property {boolean} processing
 * @property {{
 *   hours?: string;
 *   hours_from?: string;
 *   hours_to?: string;
 *   unit?: string;
 *   is_range?: boolean;
 *   confidence?: number;
 * } | undefined} userPrevInput
 * @property {boolean} isEditModalOpen
 * @property {(open: boolean) => void} setIsEditModalOpen
 * @property {(e: import('react').FormEvent<HTMLFormElement>) => void} onUpdateRow
 * @property {() => void} onDelete
 * @property {() => void} onRemoveEstimate
 * @property {(rowId: number) => void} onConfirmRow
 * @property {any} dragControls
 */

/**
 * Actions cell with edit, delete, and drag handle.
 * @param {ActionsCellProps} props
 */
function ActionsCell({
    row,
    data,
    setData,
    processing,
    userPrevInput,
    isEditModalOpen,
    setIsEditModalOpen,
    onUpdateRow,
    onDelete,
    onRemoveEstimate,
    onConfirmRow,
    dragControls,
}) {
    return (
        <div className="flex items-center justify-end p-2">
            <div className="flex justify-end gap-1">
                <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                    <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <form onSubmit={onUpdateRow}>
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
                                    <Label htmlFor={`edit-desc-${row.id}`}>
                                        Description (Optional)
                                    </Label>
                                    <Textarea
                                        id={`edit-desc-${row.id}`}
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={processing}>
                                    Save Changes
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={onDelete}
                >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Remove</span>
                </Button>
                {userPrevInput && (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                    onClick={onRemoveEstimate}
                                >
                                    <RotateCcw className="h-4 w-4" />
                                    <span className="sr-only">Clear my estimate</span>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Clear my estimate</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
                {/** @type {any} */ (row).is_suggested && onConfirmRow && (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 text-yellow-700 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300"
                                    onClick={() => onConfirmRow(row.id)}
                                >
                                    <Check className="h-4 w-4" />
                                    <span className="sr-only">Confirm</span>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Confirm suggested task</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
                <div
                    className="ml-2 flex cursor-grab items-center rounded-md border px-1 py-2 hover:bg-muted active:cursor-grabbing"
                    onPointerDown={(e) => dragControls.start(e)}
                >
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                </div>
            </div>
        </div>
    );
}
