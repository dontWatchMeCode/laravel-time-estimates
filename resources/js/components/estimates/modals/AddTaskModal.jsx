/** @import {ComponentPropsWithoutRef, FormEvent, ChangeEvent} from 'react' */

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

/**
 * @typedef {Object} AddTaskModalProps
 * @property {boolean} isOpen
 * @property {(open: boolean) => void} onOpenChange
 * @property {{
 *   data: { title: string; description: string };
 *   setData: (key: string, value: string) => void;
 *   processing: boolean;
 * }} rowForm
 * @property {(e: FormEvent<HTMLFormElement>) => void} onSubmit
 */

/**
 * Modal for adding a single task to an estimate.
 * @param {AddTaskModalProps} props
 */
export function AddTaskModal({ isOpen, onOpenChange, rowForm, onSubmit }) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    Add Task
                </Button>
            </DialogTrigger>
            <DialogContent>
                <form onSubmit={onSubmit}>
                    <DialogHeader>
                        <DialogTitle>Add New Task</DialogTitle>
                        <DialogDescription>Add a task to the estimate skeleton.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2 text-left">
                            <Label htmlFor="row-title">Task Title</Label>
                            <Input
                                id="row-title"
                                value={rowForm.data.title}
                                onChange={(/** @type {ChangeEvent<HTMLInputElement>} */ e) =>
                                    rowForm.setData('title', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="grid gap-2 text-left">
                            <Label htmlFor="row-desc">Description (Optional)</Label>
                            <Textarea
                                id="row-desc"
                                value={rowForm.data.description}
                                onChange={(/** @type {ChangeEvent<HTMLTextAreaElement>} */ e) =>
                                    rowForm.setData('description', e.target.value)
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={rowForm.processing}>
                            Add Task
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
