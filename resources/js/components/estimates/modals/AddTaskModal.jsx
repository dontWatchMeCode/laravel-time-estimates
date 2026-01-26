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
 * Modal for adding a single task to an estimate.
 */
export function AddTaskModal({ isOpen, onOpenChange, rowForm, onSubmit }) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button size="sm">Add Task</Button>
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
                                onChange={(e) => rowForm.setData('title', e.target.value)}
                                required
                            />
                        </div>
                        <div className="grid gap-2 text-left">
                            <Label htmlFor="row-desc">Description (Optional)</Label>
                            <Textarea
                                id="row-desc"
                                value={rowForm.data.description}
                                onChange={(e) => rowForm.setData('description', e.target.value)}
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
