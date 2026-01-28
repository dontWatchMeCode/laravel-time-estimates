import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

/**
 * @typedef {Object} SimilarEstimate
 * @property {number} id
 * @property {string} title
 * @property {string} client_name
 * @property {string|null} hourly_rate
 * @property {number|null} buffer_factor
 * @property {boolean} is_blind
 * @property {string|null} status
 * @property {string} estimate_type
 * @property {Array<any>} rows
 * @property {string|null} total_hours
 * @property {string|null} created_at
 * @property {{id: number; name: string; estimates_count: number}[]} tags
 * @property {{id: number; name: string}|null} project_type
 * @property {{name: string}|null} user
 */

/**
 * @typedef {Object} UseSimilarEstimatesReturn
 * @property {string} searchQuery
 * @property {(query: string) => void} setSearchQuery
 * @property {string} projectTypeFilter
 * @property {(filter: string) => void} setProjectTypeFilter
 * @property {string[]} tagFilters
 * @property {(tagId: string) => void} addTagFilter
 * @property {(tagId: string) => void} removeTagFilter
 * @property {() => void} clearTagFilters
 * @property {boolean} hasActiveFilters
 * @property {SimilarEstimate[]} similarEstimates
 * @property {boolean} isLoading
 * @property {{id: number}|null} selectedEstimate
 * @property {(estimate: {id: number}|null) => void} setSelectedEstimate
 * @property {any} selectedEstimateData
 * @property {boolean} isLoadingSelected
 * @property {any} selectedError
 */

/**
 * Custom hook to manage similar estimates search with filters and debouncing.
 * Extracts complex filtering logic from Show component.
 *
 * @param {number} excludeEstimateId - Current estimate ID to exclude from results
 * @returns {UseSimilarEstimatesReturn} - Search state, filters, and results
 */
/** @type {(excludeEstimateId: number) => UseSimilarEstimatesReturn} */
export const useSimilarEstimates = (excludeEstimateId) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
    const [projectTypeFilter, setProjectTypeFilter] = useState('');
    const [tagFilters, setTagFilters] = useState(/** @type {string[]} */ ([]));
    const [selectedEstimate, setSelectedEstimate] = useState(
        /** @type {{id: number}|null} */ (null)
    );
    /** @type {import('react').RefObject<ReturnType<typeof setTimeout> | null>} */
    const searchDebounceRef = useRef(null);

    useEffect(() => {
        if (searchDebounceRef.current) {
            clearTimeout(searchDebounceRef.current);
        }
        searchDebounceRef.current = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 300);

        return () => {
            if (searchDebounceRef.current) {
                clearTimeout(searchDebounceRef.current);
            }
        };
    }, [searchQuery]);

    const { data: similarEstimates, isLoading } = useQuery({
        queryKey: [
            'similar-estimates',
            excludeEstimateId,
            debouncedSearchQuery,
            projectTypeFilter,
            tagFilters.sort(),
        ],
        queryFn: async () => {
            const params = {
                exclude_id: excludeEstimateId,
                ...(debouncedSearchQuery && { q: debouncedSearchQuery }),
                ...(projectTypeFilter && { project_type_id: projectTypeFilter }),
                ...(tagFilters.length > 0 && { tags: tagFilters }),
            };
            const response = await axios.get(route('estimates.search'), { params });
            return Array.isArray(response.data.estimates) ? response.data.estimates : [];
        },
    });

    const {
        data: selectedEstimateData,
        isLoading: isLoadingSelected,
        error: selectedError,
    } = useQuery({
        queryKey: ['estimate', selectedEstimate?.id],
        queryFn: async () => {
            const response = await axios.get(
                route('estimates.api.show', /** @type {{id: number}} */ (selectedEstimate).id)
            );
            return response.data.estimate;
        },
        enabled: !!selectedEstimate,
    });

    const addTagFilter = (/** @type {string} */ tagId) => {
        if (tagId && !tagFilters.includes(tagId)) {
            setTagFilters([...tagFilters, tagId]);
        }
    };

    const removeTagFilter = (/** @type {string} */ tagId) => {
        setTagFilters(tagFilters.filter((/** @type {string} */ id) => id !== tagId));
    };

    const clearTagFilters = () => {
        setTagFilters([]);
    };

    const hasActiveFilters = !!searchQuery || !!projectTypeFilter || tagFilters.length > 0;

    return {
        searchQuery,
        setSearchQuery,
        projectTypeFilter,
        setProjectTypeFilter,
        tagFilters,
        addTagFilter,
        removeTagFilter,
        clearTagFilters,
        hasActiveFilters,
        similarEstimates: similarEstimates || [],
        isLoading,
        selectedEstimate,
        setSelectedEstimate,
        selectedEstimateData,
        isLoadingSelected,
        selectedError,
    };
};
