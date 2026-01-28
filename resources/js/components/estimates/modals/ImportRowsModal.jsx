import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { calculateRowRawTime } from '@/hooks/useEstimateData';

/**
 * Modal for importing tasks from similar estimates.
 * @param {any} props
 */
export function ImportRowsModal({
    sourceEstimate,
    isOpen,
    onClose,
    onImport,
    selectedRows,
    onToggleRow,
}) {
    const allRows = sourceEstimate?.rows || [];
    const selectAll = allRows.length > 0 && selectedRows.length === allRows.length;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="flex max-h-[80vh] max-w-2xl flex-col overflow-hidden">
                <DialogHeader>
                    <DialogTitle>Import Tasks from {sourceEstimate?.title}</DialogTitle>
                    <DialogDescription>
                        Select tasks you want to import from this similar project.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex-1 space-y-2 overflow-y-auto py-4 pl-1">
                    <div className="mb-4 flex items-center justify-between gap-2 border-b pb-2">
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="select-all"
                                checked={selectAll}
                                onChange={() => onToggleRow(null)}
                                className="rounded border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                            />
                            <label
                                htmlFor="select-all"
                                className="cursor-pointer text-sm font-medium"
                            >
                                Select All ({allRows.length} tasks)
                            </label>
                        </div>
                        <div className="text-xs font-medium text-muted-foreground">Time</div>
                    </div>
                    {allRows.map((/** @type {any} */ row) => {
                        const rowRawTime = calculateRowRawTime(row);
                        return (
                            <div
                                key={row.id}
                                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                                    selectedRows.includes(row.id)
                                        ? 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30'
                                        : 'border-border bg-secondary/20 hover:bg-secondary/30'
                                }`}
                                onClick={() => onToggleRow(row.id)}
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedRows.includes(row.id)}
                                    onChange={() => onToggleRow(row.id)}
                                    className="mt-0.5 rounded border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-sm font-medium text-foreground">
                                        {row.title}
                                    </div>
                                    {row.description && (
                                        <div className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                            {row.description}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-shrink-0 text-right">
                                    <div className="text-sm font-semibold text-foreground">
                                        {rowRawTime.toFixed(1)}h
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    {allRows.length === 0 && (
                        <div className="py-8 text-center text-sm text-muted-foreground">
                            No tasks available to import.
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={onImport} disabled={selectedRows.length === 0}>
                        Import {selectedRows.length} Task{selectedRows.length !== 1 ? 's' : ''}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
