import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * @typedef {Object} Stats
 * @property {Array<{ id: number; mean: number; avgConfidence: number; count: number; totalActualCount: number }>} rowStats
 * @property {number} totalMeanHours
 * @property {number} bufferedHours
 * @property {number} totalCost
 * @property {boolean} isBlind
 * @property {boolean} hasSensitiveData
 */

/**
 * @typedef {Object} EstimateData
 * @property {number | null} buffer_factor
 * @property {string | null} hourly_rate
 */

/**
 * @typedef {Object} Props
 * @property {Stats} stats
 * @property {EstimateData} estimate
 * @property {boolean} showSummary
 */

/**
 * Summary cards showing estimate statistics.
 * @param {Props} props
 */
export function EstimateSummaryCards({ stats, estimate, showSummary }) {
    if (!showSummary) {
        return null;
    }

    return (
        <div
            className={`mb-6 grid grid-cols-1 gap-4 transition-all duration-300 animate-in fade-in slide-in-from-top-2 ${stats.hasSensitiveData ? 'md:grid-cols-4' : 'md:grid-cols-1'}`}
        >
            <Card className="border-border bg-card">
                <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-medium uppercase text-muted-foreground">
                        {stats.isBlind ? 'My Mean Hours' : 'Base Hours'}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-foreground">
                        ${estimate.hourly_rate ? parseFloat(estimate.hourly_rate).toFixed(0) : '0'}
                    </div>
                </CardContent>
            </Card>
            {stats.hasSensitiveData && (
                <>
                    <Card className="border-border bg-card">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xs font-medium uppercase text-muted-foreground">
                                Buffer ({estimate.buffer_factor}x)
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">
                                {stats.bufferedHours.toFixed(1)}h
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-border bg-card">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xs font-medium uppercase text-muted-foreground">
                                Hourly Rate
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">
                                $
                                {estimate.hourly_rate
                                    ? parseFloat(estimate.hourly_rate).toFixed(0)
                                    : '0'}
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xs font-medium uppercase text-blue-600 dark:text-blue-400">
                                {stats.isBlind ? 'My Quote Estimate' : 'Total Quote'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                $
                                {stats.totalCost.toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })}
                            </div>
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
