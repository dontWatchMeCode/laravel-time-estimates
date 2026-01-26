import { useState, useCallback } from 'react';

/**
 * Custom hook to manage confirm/alert modal states.
 * Centralizes the pattern for showing confirmation and alert dialogs.
 *
 * @returns {Object} - Alert and confirm modal states and helper functions
 */
export function useConfirmModal() {
    const [alertModal, setAlertModal] = useState({ show: false, title: '', message: '' });
    const [confirmModal, setConfirmModal] = useState({
        show: false,
        title: '',
        message: '',
        onConfirm: null,
    });

    const showAlert = useCallback((title, message) => {
        setAlertModal({ show: true, title, message });
    }, []);

    const closeAlert = useCallback(() => {
        setAlertModal((prev) => ({ ...prev, show: false }));
    }, []);

    const showConfirm = useCallback((title, message, onConfirm) => {
        setConfirmModal({ show: true, title, message, onConfirm });
    }, []);

    const closeConfirm = useCallback(() => {
        setConfirmModal((prev) => ({ ...prev, show: false }));
    }, []);

    return {
        alertModal,
        confirmModal,
        showAlert,
        closeAlert,
        showConfirm,
        closeConfirm,
    };
}
