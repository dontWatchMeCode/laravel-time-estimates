import { useState } from 'react';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles } from 'lucide-react';

/** @import {ChangeEvent, FormEvent, ReactNode} from 'react' */

/**
 * @typedef {Object} Task
 * @property {string} title
 * @property {string} description
 * @property {number} level
 */

/**
 * Parse markdown text into task objects.
 * @param {string} text
 * @returns {Task[]}
 */
function parseMarkdownTasks(text) {
    const lines = text.split('\n');
    const tasks = /** @type {Task[]} */ ([]);
    let currentTask = /** @type {Task | null} */ (null);

    for (const line of lines) {
        const trimmed = line.trim();

        const headingMatch = trimmed.match(/^(#+)\s+(.+)/);
        if (headingMatch) {
            if (currentTask) {
                currentTask.description = currentTask.description.trim();
                tasks.push(currentTask);
            }
            const level = headingMatch[1].length;
            const title = headingMatch[2].trim();
            currentTask = {
                title,
                description: '',
                level,
            };
        } else if (currentTask) {
            currentTask.description += (currentTask.description ? '\n' : '') + line;
        } else if (trimmed) {
            currentTask = {
                title: trimmed,
                description: '',
                level: 1,
            };
            tasks.push(currentTask);
            currentTask = null;
        }
    }

    if (currentTask) {
        currentTask.description = currentTask.description.trim();
        tasks.push(currentTask);
    }

    return tasks;
}

/**
 * @typedef {Object} AddMultipleTasksModalProps
 * @property {boolean} isOpen
 * @property {(open: boolean) => void} onOpenChange
 * @property {(tasks: Task[]) => void} onSubmit
 * @property {(title: string, message: string) => void} showAlert
 */

/**
 * Modal for adding multiple tasks via markdown input.
 * @param {AddMultipleTasksModalProps} props
 */
export function AddMultipleTasksModal({ isOpen, onOpenChange, onSubmit, showAlert }) {
    const [markdownInput, setMarkdownInput] = useState('');
    const [tasksPreview, setTasksPreview] = useState(/** @type {Task[]} */ ([]));
    const [isFormatModalOpen, setIsFormatModalOpen] = useState(false);

    /**
     * @param {ChangeEvent<HTMLTextAreaElement>} e
     */
    const handleMarkdownInputChange = (e) => {
        const input = e.target.value;
        setMarkdownInput(input);
        const parsedTasks = parseMarkdownTasks(input);
        setTasksPreview(parsedTasks);
    };

    const handleSubmit = async () => {
        if (tasksPreview.length === 0) {
            showAlert('Validation Error', 'No tasks to create. Please enter markdown text.');
            return;
        }

        await onSubmit(tasksPreview);
        setMarkdownInput('');
        setTasksPreview([]);
    };

    const handleClear = () => {
        setMarkdownInput('');
        setTasksPreview([]);
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onOpenChange}>
                <DialogTrigger asChild>
                    <Button size="sm" variant="secondary">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Add Multiple
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                    <DialogHeader>
                        <DialogTitle>Add Multiple Tasks</DialogTitle>
                        <DialogDescription>
                            Use markdown to create multiple tasks at once.
                            <button
                                type="button"
                                onClick={() => setIsFormatModalOpen(true)}
                                className="ml-2 text-primary underline"
                            >
                                View format guide
                            </button>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="markdown-input">Markdown Input</Label>
                            <Textarea
                                id="markdown-input"
                                placeholder={`# Task 1\nDescription for task 1\n\n# Task 2\nDescription for task 2\n\n# Task 3`}
                                value={markdownInput}
                                onChange={handleMarkdownInputChange}
                                rows={12}
                                className="font-mono text-sm"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label>Preview</Label>
                            <div className="h-[300px] overflow-y-auto rounded-md border bg-muted p-4">
                                {tasksPreview.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        Enter markdown to see preview
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {tasksPreview.map(
                                            (
                                                /** @type {Task} */ task,
                                                /** @type {number} */ index
                                            ) => (
                                                <div
                                                    key={index}
                                                    className="rounded-md border bg-card p-3"
                                                >
                                                    <h4 className="text-sm font-medium">
                                                        {task.title}
                                                    </h4>
                                                    {task.description && (
                                                        <p className="mt-1 whitespace-pre-wrap text-xs text-muted-foreground">
                                                            {task.description}
                                                        </p>
                                                    )}
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={handleClear}>
                            Clear
                        </Button>
                        <Button onClick={handleSubmit} disabled={tasksPreview.length === 0}>
                            Create {tasksPreview.length} Task{tasksPreview.length !== 1 ? 's' : ''}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <FormatGuideModal
                isOpen={isFormatModalOpen}
                onClose={() => setIsFormatModalOpen(false)}
            />
        </>
    );
}

/**
 * @typedef {Object} FormatGuideModalProps
 * @property {boolean} isOpen
 * @property {() => void} onClose
 */

/**
 * Modal showing markdown format guide.
 * @param {FormatGuideModalProps} props
 */
function FormatGuideModal({ isOpen, onClose }) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Markdown Format Guide</DialogTitle>
                    <DialogDescription>
                        Use markdown headings to structure your tasks.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div>
                        <h4 className="mb-2 font-medium">Multiple Tasks</h4>
                        <pre className="block whitespace-pre-wrap rounded bg-muted p-2 font-mono text-sm">{`# First Task
# Second Task
# Third Task`}</pre>
                    </div>
                    <div>
                        <h4 className="mb-2 font-medium">Tasks with Descriptions</h4>
                        <pre className="block whitespace-pre-wrap rounded bg-muted p-2 font-mono text-sm">{`# Setup Database
Configure PostgreSQL connection and run migrations

# Create User Auth
Implement login and registration endpoints

# Build Dashboard
Design and implement the main dashboard view`}</pre>
                    </div>
                    <div className="text-sm text-muted-foreground">
                        <p>• Use # to create a new task</p>
                        <p>• Text under a heading becomes the task description</p>
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={onClose}>Got it</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
