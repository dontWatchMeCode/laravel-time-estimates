import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp, ArrowLeft, X } from 'lucide-react';
import { calculateEstimateTotals } from '@/hooks/useEstimateData';

/**
 * Sidebar section for browsing and selecting similar projects.
 * @param {any} props
 */
export function SimilarProjectsList({
    isOpen,
    onToggle,
    searchQuery,
    onSearchQueryChange,
    projectTypeFilter,
    onProjectTypeFilterChange,
    tagFilters,
    onAddTagFilter,
    onRemoveTagFilter,
    onClearTagFilters,
    projectTypes,
    availableTags,
    similarEstimates,
    isLoading,
    selectedEstimate,
    onSelectEstimate,
    selectedEstimateData,
    isLoadingSelected,
    selectedEstimateError,
    onImport,
    hasActiveFilters,
}) {
    if (selectedEstimate) {
        return (
            <SelectedEstimateView
                estimate={selectedEstimateData}
                isLoading={isLoadingSelected}
                error={selectedEstimateError}
                onBack={() => onSelectEstimate(null)}
                onImport={onImport}
            />
        );
    }

    return (
        <>
            <button
                className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-secondary/50"
                onClick={onToggle}
            >
                <CardTitle className="text-base font-medium">Similar Projects</CardTitle>
                {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
            </button>
            <CardContent className={isOpen ? 'p-0' : 'hidden'}>
                <div className="space-y-3 p-4">
                    <SearchFilters
                        searchQuery={searchQuery}
                        onSearchQueryChange={onSearchQueryChange}
                        projectTypeFilter={projectTypeFilter}
                        onProjectTypeFilterChange={onProjectTypeFilterChange}
                        tagFilters={tagFilters}
                        onAddTagFilter={onAddTagFilter}
                        onRemoveTagFilter={onRemoveTagFilter}
                        onClearTagFilters={onClearTagFilters}
                        projectTypes={projectTypes}
                        availableTags={availableTags}
                        isLoading={isLoading}
                    />
                    <div className="border-t border-border pt-3">
                        {similarEstimates && similarEstimates.length > 0 ? (
                            <div className="space-y-3">
                                {similarEstimates.map((/** @type {any} */ similarEstimate) => (
                                    <SimilarEstimateCard
                                        key={similarEstimate.id}
                                        estimate={similarEstimate}
                                        onClick={() => onSelectEstimate(similarEstimate)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="py-8 text-center text-sm text-muted-foreground">
                                {hasActiveFilters
                                    ? 'No matching projects found'
                                    : 'Use filters to search similar projects'}
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </>
    );
}

/**
 * Search filters for similar projects.
 * @param {any} props
 */
function SearchFilters({
    searchQuery,
    onSearchQueryChange,
    projectTypeFilter,
    onProjectTypeFilterChange,
    tagFilters,
    onAddTagFilter,
    onRemoveTagFilter,
    onClearTagFilters,
    projectTypes,
    availableTags,
    isLoading,
}) {
    return (
        <div className="space-y-3">
            <div className="relative">
                <Input
                    type="text"
                    placeholder="Search title or client..."
                    value={searchQuery}
                    onChange={(e) => onSearchQueryChange(e.target.value)}
                    className="text-sm"
                />
                {isLoading && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                    </div>
                )}
            </div>
            <select
                value={projectTypeFilter}
                onChange={(e) => onProjectTypeFilterChange(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
                <option value="">All Project Types</option>
                {projectTypes?.map((/** @type {any} */ pt) => (
                    <option key={pt.id} value={pt.id}>
                        {pt.name}
                    </option>
                ))}
            </select>
            <select
                value=""
                onChange={(e) => {
                    const tagId = parseInt(e.target.value);
                    if (tagId) {
                        onAddTagFilter(tagId);
                    }
                    e.target.value = '';
                }}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
                <option value="">Add Tag Filter</option>
                {availableTags?.map((/** @type {any} */ tag) => (
                    <option key={tag.id} value={tag.id} disabled={tagFilters.includes(tag.id)}>
                        {tag.name} ({tag.estimates_count})
                    </option>
                ))}
            </select>
            {tagFilters.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {tagFilters.map((/** @type {number} */ tagId) => {
                        const tag = availableTags?.find((/** @type {any} */ t) => t.id === tagId);
                        return (
                            <Badge
                                key={tagId}
                                variant="secondary"
                                className="cursor-pointer"
                                onClick={() => onRemoveTagFilter(tagId)}
                            >
                                {tag?.name}
                                <X className="ml-1 h-3 w-3" />
                            </Badge>
                        );
                    })}
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 px-2 text-xs"
                        onClick={onClearTagFilters}
                    >
                        Clear Tags
                    </Button>
                </div>
            )}
        </div>
    );
}

/**
 * Card for a single similar estimate.
 * @param {any} props
 */
function SimilarEstimateCard({ estimate, onClick }) {
    return (
        <div
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/50 bg-secondary/30 p-3 transition-colors hover:bg-secondary/50"
            onClick={onClick}
        >
            <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-foreground">
                        {estimate.title}
                    </span>
                    <Badge variant="secondary" className="text-[10px]">
                        {estimate.project_type?.name || 'No Type'}
                    </Badge>
                </div>
                <div className="mb-1 text-xs text-muted-foreground">{estimate.client_name}</div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{estimate.total_hours?.toFixed(1) || 0}h</span>
                    <span>•</span>
                    <span>{new Date(estimate.created_at).toLocaleDateString()}</span>
                    {estimate.tags?.length > 0 && (
                        <>
                            <span>•</span>
                            <div className="flex gap-1">
                                {estimate.tags.slice(0, 3).map((/** @type {any} */ tag) => (
                                    <Badge
                                        key={tag.id}
                                        variant="outline"
                                        className="px-1 text-[10px]"
                                    >
                                        {tag.name}
                                    </Badge>
                                ))}
                                {estimate.tags.length > 3 && (
                                    <span className="text-[10px] text-muted-foreground">
                                        +{estimate.tags.length - 3}
                                    </span>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

/**
 * View for selected estimate details.
 * @param {any} props
 */
function SelectedEstimateView({ estimate, isLoading, error, onBack, onImport }) {
    if (isLoading) {
        return (
            <CardContent className="p-0">
                <div className="border-b border-border p-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onBack}
                        className="text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to List
                    </Button>
                </div>
                <div className="py-8 text-center text-muted-foreground">Loading...</div>
            </CardContent>
        );
    }

    if (error) {
        return (
            <CardContent className="p-0">
                <div className="border-b border-border p-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onBack}
                        className="text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to List
                    </Button>
                </div>
                <div className="py-8 text-center text-xs text-destructive">
                    Error: {error.message || 'Failed to load estimate'}
                </div>
            </CardContent>
        );
    }

    if (!estimate) {
        return (
            <CardContent className="p-0">
                <div className="border-b border-border p-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onBack}
                        className="text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to List
                    </Button>
                </div>
                <div className="py-8 text-center text-xs text-muted-foreground">
                    No data returned
                </div>
            </CardContent>
        );
    }

    const { totalHours, totalCost } = calculateEstimateTotals(estimate);

    return (
        <CardContent className="p-0">
            <div className="border-b border-border p-4">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onBack}
                    className="text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to List
                </Button>
            </div>
            <div className="space-y-4 p-4">
                <div>
                    <h3 className="mb-1 text-sm font-semibold text-foreground">
                        {estimate.title || 'Unknown'}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        {estimate.client_name || 'Unknown'}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-secondary/30 p-2">
                        <div className="text-[10px] font-medium uppercase text-muted-foreground">
                            Base Hours
                        </div>
                        <div className="text-lg font-bold text-foreground">
                            {totalHours.toFixed(1)}h
                        </div>
                    </div>
                    <div className="rounded-lg bg-secondary/30 p-2">
                        <div className="text-[10px] font-medium uppercase text-muted-foreground">
                            Total Quote
                        </div>
                        <div className="text-lg font-bold text-foreground">
                            $
                            {totalCost.toLocaleString(undefined, {
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 0,
                            })}
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="text-[10px] font-medium uppercase text-muted-foreground">
                        Details
                    </div>
                    <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Type:</span>
                            <span className="font-medium">
                                {estimate.estimate_type === 'rough' ? 'Rough' : 'Detailed'}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Status:</span>
                            <span className="font-medium">
                                {String(estimate.status || '').toUpperCase()}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Tasks:</span>
                            <span className="font-medium">{estimate.rows?.length || 0}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Created:</span>
                            <span className="font-medium">
                                {new Date(estimate.created_at || new Date()).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                </div>

                {estimate.tags && estimate.tags.length > 0 && (
                    <div className="space-y-2">
                        <div className="text-[10px] font-medium uppercase text-muted-foreground">
                            Tags
                        </div>
                        <div className="flex flex-wrap gap-1">
                            {estimate.tags.map((/** @type {any} */ tag) => (
                                <Badge key={tag.id} variant="secondary" className="text-[10px]">
                                    {tag.name}
                                </Badge>
                            ))}
                        </div>
                    </div>
                )}

                <Button className="w-full text-xs" onClick={onImport}>
                    Import Tasks
                </Button>

                <Button variant="outline" className="w-full text-xs" asChild>
                    <Link href={route('estimates.show', estimate.id)}>View Full Estimate →</Link>
                </Button>
            </div>
        </CardContent>
    );
}
