import { useState, useCallback } from 'react';

/**
 * Custom hook to manage multiple modal states with a single state object.
 * Follows the React standard to consolidate related boolean flags.
 *
 * @param {Object} initialModals - Object with modal names as keys and false as initial values
 * @returns {Object} - Modal state object and helper functions
 */
export function useModalStates(initialModals = {}) {
    const [modals, setModals] = useState(initialModals);

    const openModal = useCallback((modalName) => {
        setModals((prev) => ({ ...prev, [modalName]: true }));
    }, []);

    const closeModal = useCallback((modalName) => {
        setModals((prev) => ({ ...prev, [modalName]: false }));
    }, []);

    const toggleModal = useCallback((modalName) => {
        setModals((prev) => ({ ...prev, [modalName]: !prev[modalName] }));
    }, []);

    const isOpen = useCallback(
        (modalName) => {
            // @ts-expect-error - dynamic access on modal state
            return modals[modalName] ?? false;
        },
        [modals]
    );

    return {
        modals,
        openModal,
        closeModal,
        toggleModal,
        isOpen,
        setModals,
    };
}
