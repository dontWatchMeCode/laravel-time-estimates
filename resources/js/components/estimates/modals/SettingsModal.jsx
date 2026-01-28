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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Settings, X } from 'lucide-react';
import ClientAutocomplete from '@/components/ClientAutocomplete';

/**
 * Modal for editing estimate settings.
 * @param {any} props
 */
export function SettingsModal({
    isOpen,
    onOpenChange,
    settingsForm,
    estimate,
    availableTags,
    onUpdateSettings,
    onAddNewTag,
    projectTypes,
    canUpdateProjectDetails,
}) {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" size="icon">
                    <Settings className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <form onSubmit={onUpdateSettings}>
                    <DialogHeader>
                        <DialogTitle>Estimate Settings</DialogTitle>
                        <DialogDescription>Update project details and constants.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="title">Project Title</Label>
                            <Input
                                id="title"
                                value={settingsForm.data.title}
                                onChange={(e) => settingsForm.setData('title', e.target.value)}
                                required
                            />
                        </div>
                        <ClientAutocomplete
                            value={settingsForm.data.client_name}
                            onChange={(val) => settingsForm.setData('client_name', val)}
                            placeholder="e.g., Acme Corp"
                        />
                        {projectTypes && projectTypes.length > 0 && (
                            <div className="grid gap-2">
                                <Label htmlFor="project_type_id">Project Type</Label>
                                <select
                                    id="project_type_id"
                                    value={settingsForm.data.project_type_id}
                                    onChange={(e) =>
                                        settingsForm.setData(
                                            'project_type_id',
                                            e.target.value ? parseInt(e.target.value) : ''
                                        )
                                    }
                                    disabled={!canUpdateProjectDetails}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <option value="">No project type</option>
                                    {projectTypes.map((/** @type {any} */ pt) => (
                                        <option key={pt.id} value={pt.id}>
                                            {pt.name}
                                        </option>
                                    ))}
                                </select>
                                {!canUpdateProjectDetails && (
                                    <p className="text-[10px] text-muted-foreground">
                                        You do not have permission to change the project type.
                                    </p>
                                )}
                            </div>
                        )}
                        <div className="grid gap-2">
                            <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
                            <Input
                                id="hourly_rate"
                                type="number"
                                value={settingsForm.data.hourly_rate}
                                onChange={(e) =>
                                    settingsForm.setData('hourly_rate', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="buffer_factor">Buffer Factor (e.g. 1.2)</Label>
                            <Input
                                id="buffer_factor"
                                type="number"
                                step="0.05"
                                value={settingsForm.data.buffer_factor}
                                onChange={(e) =>
                                    settingsForm.setData('buffer_factor', e.target.value)
                                }
                                required
                            />
                        </div>
                        {estimate.status === 'draft' && (
                            <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.3">
                                    <Label>Enforce blind estimation</Label>
                                    <p className="text-[10px] text-muted-foreground">
                                        Hides all team data from everyone until finalized.
                                    </p>
                                </div>
                                <Switch
                                    checked={settingsForm.data.is_blind}
                                    onCheckedChange={(checked) =>
                                        settingsForm.setData('is_blind', checked)
                                    }
                                />
                            </div>
                        )}
                        <TagSelector
                            selectedTags={settingsForm.data.tags}
                            availableTags={availableTags}
                            newTagName={settingsForm.data.new_tag_name}
                            onNewTagNameChange={(/** @type {string} */ val) => settingsForm.setData('new_tag_name', val)}
                            onTagsChange={(/** @type {any} */ tags) => settingsForm.setData('tags', tags)}
                            onAddNewTag={onAddNewTag}
                        />
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={settingsForm.processing}>
                            Save Settings
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Tag selector component for settings modal.
 * @param {any} props
 */
function TagSelector({
    selectedTags,
    availableTags,
    newTagName,
    onNewTagNameChange,
    onTagsChange,
    onAddNewTag,
}) {
    /**
     * @param {number} tagId
     */
    const removeTag = (tagId) => {
        onTagsChange((selectedTags || []).filter((/** @type {number} */ id) => id !== tagId));
    };

    /**
     * @param {number} tagId
     */
    const addTag = (tagId) => {
        if (!selectedTags?.includes(tagId)) {
            onTagsChange([...(selectedTags || []), tagId]);
        }
        onNewTagNameChange('');
    };

    /**
     * @param {import('react').KeyboardEvent} e
     */
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && newTagName?.trim()) {
            e.preventDefault();
            onAddNewTag(newTagName.trim());
        }
    };

    return (
        <div className="grid gap-3">
            <Label>Tags</Label>
            <div className="space-y-2">
                <div className="flex min-h-[38px] flex-wrap gap-2 rounded-md border bg-background p-2">
                    {selectedTags?.map((/** @type {number} */ tagId) => {
                        const tag = availableTags?.find((/** @type {any} */ t) => t.id === tagId);
                        if (!tag) return null;
                        return (
                            <Badge
                                key={tag.id}
                                variant="default"
                                className="flex items-center gap-1"
                            >
                                {tag.name}
                                <button
                                    type="button"
                                    onClick={() => removeTag(tag.id)}
                                    className="rounded-full p-0.5 hover:bg-primary/80"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </Badge>
                        );
                    })}
                    <input
                        type="text"
                        placeholder="Search or create tag..."
                        className="min-w-[150px] flex-1 border-0 bg-transparent text-sm outline-none"
                        value={newTagName || ''}
                        onChange={(e) => onNewTagNameChange(e.target.value)}
                        onKeyPress={handleKeyPress}
                    />
                </div>
                {(newTagName || availableTags?.length > 0) && (
                    <div className="max-h-[200px] overflow-y-auto rounded-md border bg-background">
                        {newTagName && (
                            <button
                                type="button"
                                className="w-full px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
                                onClick={() => onAddNewTag(newTagName.trim())}
                            >
                                Create "{newTagName}"
                            </button>
                        )}
                        {!newTagName &&
                            availableTags?.map((/** @type {any} */ tag) => (
                                <button
                                    type="button"
                                    key={tag.id}
                                    className={`w-full px-3 py-2 text-left text-sm transition-colors hover:bg-muted ${
                                        selectedTags?.includes(tag.id) ? 'opacity-50' : ''
                                    }`}
                                    onClick={() => addTag(tag.id)}
                                >
                                    {tag.name}
                                    {tag.estimates_count > 0 && (
                                        <span className="ml-2 text-xs text-muted-foreground">
                                            ({tag.estimates_count})
                                        </span>
                                    )}
                                </button>
                            ))}
                    </div>
                )}
            </div>
        </div>
    );
}
