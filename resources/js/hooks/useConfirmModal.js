import { useState, useCallback } from 'react';

/** @import {Dispatch, SetStateAction} from 'react' */

/**
 * @typedef {Object} AlertModalState
 * @property {boolean} show
 * @property {string} title
 * @property {string} message
 */

/**
 * @typedef {Object} ConfirmModalState
 * @property {boolean} show
 * @property {string} title
 * @property {string} message
 * @property {any} onConfirm
 */

/**
 * Custom hook to manage confirm/alert modal states.
 * Centralizes pattern for showing confirmation and alert dialogs.
 *
 * @returns {{ alertModal: AlertModalState, confirmModal: ConfirmModalState, showAlert: (title: string, message: string) => void, closeAlert: () => void, showConfirm: (title: string, message: string, onConfirm: any) => void, closeConfirm: () => void }}
 */
export function useConfirmModal() {
    const [alertModal, setAlertModal] = useState(
        /** @type {AlertModalState} */ ({ show: false, title: '', message: '' })
    );
    const [confirmModal, setConfirmModal] = useState(
        /** @type {ConfirmModalState} */ {
            show: false,
            title: '',
            message: '',
            onConfirm: null,
        }
    );

    const showAlert = useCallback((/** @type {string} */ title, /** @type {string} */ message) => {
        setAlertModal({ show: true, title, message });
    }, []);

    const closeAlert = useCallback(() => {
        setAlertModal((prev) => ({ ...prev, show: false }));
    }, []);

    const showConfirm = useCallback(
        (
            /** @type {string} */ title,
            /** @type {string} */ message,
            /** @type {any} */ onConfirm
        ) => {
            setConfirmModal({ show: true, title, message, onConfirm });
        },
        []
    );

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
