import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

/**
 * Custom hook to manage similar estimates search with filters and debouncing.
 * Extracts the complex filtering logic from the Show component.
 *
 * @param {number} excludeEstimateId - Current estimate ID to exclude from results
 * @returns {Object} - Search state, filters, and results
 */
export function useSimilarEstimates(excludeEstimateId) {
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
    const [projectTypeFilter, setProjectTypeFilter] = useState('');
    const [tagFilters, setTagFilters] = useState([]);
    const [selectedEstimate, setSelectedEstimate] = useState(null);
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
            const response = await axios.get(route('estimates.api.show', selectedEstimate.id));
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

    // @ts-expect-error - operands might have different types
    const hasActiveFilters = searchQuery || projectTypeFilter || tagFilters.length > 0;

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
}
