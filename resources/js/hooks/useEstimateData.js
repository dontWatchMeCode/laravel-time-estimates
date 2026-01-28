import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useIdleDetection } from '@/hooks/useIdleDetection';

/**
 * @typedef {Object} EstimateRow
 * @property {number} id
 * @property {string} title
 * @property {string|null} description
 * @property {number|null} min_hours
 * @property {number|null} max_hours
 * @property {number|null} buffered_min_hours
 * @property {number|null} buffered_max_hours
 * @property {string|null} note
 * @property {string} status
 * @property {number} order
 * @property {number|null} assigned_to
 * @property {string|null} confirmed_by
 * @property {Array<any>} inputs
 */

/**
 * @typedef {Object} Estimate
 * @property {number} id
 * @property {string} title
 * @property {string} client_name
 * @property {string} status
 * @property {string} estimate_type
 * @property {boolean} is_blind
 * @property {number|null} hourly_rate
 * @property {number|null} buffer_factor
 * @property {Array<any>} tags
 * @property {Array<EstimateRow>} rows
 */

/**
 * @typedef {Object} UseEstimateDataReturn
 * @property {Estimate} estimate
 * @property {Object} stats
 * @property {Object} invalidateEstimate
 * @property {Object} setOptimisticRows
 * @property {Object} getPreviousData
 * @property {Object} restorePreviousData
 * @property {Object} queryClient
 */

/**
 * Custom hook to manage estimate data with polling based on user idle state.
 *
 * @param {Estimate} initialEstimate - Initial estimate data from server
 * @param {number} userId - Current user ID
 * @param {boolean} isLocalBlind - Local blind mode toggle
 * @param {boolean} isAdminOrManager - Whether user is admin or manager
 * @returns {UseEstimateDataReturn} - Estimate data and calculated statistics
 */
export function useEstimateData(initialEstimate, userId, isLocalBlind, isAdminOrManager) {
    const queryClient = useQueryClient();
    const { isIdle } = useIdleDetection(30000);

    const { data: pollData } = useQuery({
        queryKey: ['estimate', initialEstimate.id],
        queryFn: async () => {
            const response = await axios.get(route('estimates.api.show', initialEstimate.id));
            return response.data.estimate;
        },
        initialData: initialEstimate,
        refetchInterval: isIdle ? 60000 : 3000,
    });

    const estimate = pollData;

    const stats = useMemo(() => {
        const isBlind =
            ((estimate.is_blind && !isAdminOrManager) || isLocalBlind) &&
            estimate.status === 'draft';

        let totalMeanHours = 0;
        const rowStats = (estimate.rows || []).map((/** @type {any} */ row) => {
            const rowStat = /** @type {any} */ (calculateRowStats(row, isBlind, userId));
            totalMeanHours += rowStat.mean;

            return {
                id: row.id,
                mean: rowStat.mean,
                avgConfidence: rowStat.avgConfidence,
                count: rowStat.visibleCount,
                totalActualCount: rowStat.totalInputsCount,
            };
        });

        const bufferFactor = estimate.buffer_factor || 1;
        const hourlyRate = estimate.hourly_rate
            ? parseFloat(/** @type {string} */ estimate.hourly_rate)
            : 0;
        const bufferedHours = totalMeanHours * bufferFactor;
        const totalCost = bufferedHours * hourlyRate;

        return {
            rowStats,
            totalMeanHours,
            bufferedHours,
            totalCost,
            isBlind,
            hasSensitiveData:
                estimate.buffer_factor !== undefined && estimate.hourly_rate !== undefined,
        };
    }, [estimate, userId, isLocalBlind, isAdminOrManager]);

    const invalidateEstimate = () => {
        queryClient.invalidateQueries({ queryKey: ['estimate', estimate.id] });
    };

    const setOptimisticRows = (/** @type {any} */ updater) => {
        queryClient.setQueryData(['estimate', estimate.id], (/** @type {any} */ old) => ({
            ...old,
            rows: typeof updater === 'function' ? updater(/** @type {any} */ old.rows) : updater,
        }));
    };

    const getPreviousData = () => {
        return queryClient.getQueryData(['estimate', estimate.id]);
    };

    const restorePreviousData = (/** @type {any} */ previousData) => {
        queryClient.setQueryData(['estimate', estimate.id], previousData);
    };

    return {
        estimate,
        stats,
        invalidateEstimate,
        setOptimisticRows,
        getPreviousData,
        restorePreviousData,
        queryClient,
    };
}

/**
 * Calculate statistics for a single row.
 */
/**
 * Calculate statistics for a single row.
 * @param {EstimateRow} row
 * @param {boolean} isBlind
 * @param {number} currentUserId
 * @returns {Object}
 */
function calculateRowStats(row, isBlind, currentUserId) {
    const inputs = row.inputs || [];
    const totalInputsCount = inputs.length;

    const visibleInputs = isBlind
        ? inputs.filter((i) => i.user_id === currentUserId && i.hours !== undefined)
        : inputs.filter((i) => i.hours !== undefined);

    const vCount = visibleInputs.length;
    const sum = visibleInputs.reduce((acc, input) => acc + parseFloat(input.hours || 0), 0);
    const mean = vCount > 0 ? sum / vCount : 0;
    const avgConfidence =
        vCount > 0
            ? visibleInputs.reduce((acc, input) => acc + (input.confidence || 0), 0) / vCount
            : 0;

    return { mean, avgConfidence, visibleCount: vCount, totalInputsCount };
}

/**
 * Calculate totals for an entire estimate.
 */
export function calculateEstimateTotals(/** @type {any} */ estimate) {
    const rows = estimate.rows || [];
    const totalHours = rows.reduce((/** @type {number} */ sum, /** @type {any} */ row) => {
        const inputs = row.inputs || [];
        if (inputs.length === 0) return sum;

        const sumHours = inputs.reduce((/** @type {number} */ acc, /** @type {any} */ input) => acc + (parseFloat(input.hours) || 0), 0);
        return sum + sumHours / inputs.length;
    }, 0);

    const bufferFactor = parseFloat(estimate.buffer_factor) || 1;
    const hourlyRate = parseFloat(estimate.hourly_rate) || 0;
    const bufferedHours = totalHours * bufferFactor;
    const totalCost = bufferedHours * hourlyRate;

    return { totalHours, bufferedHours, totalCost };
}

/**
 * Calculate raw time for a single row.
 */
export function calculateRowRawTime(/** @type {any} */ row) {
    const inputs = row.inputs || [];
    if (inputs.length === 0) return 0;

    const sumHours = inputs.reduce((/** @type {number} */ acc, /** @type {any} */ input) => acc + (parseFloat(input.hours) || 0), 0);
    return sumHours / inputs.length;
}
