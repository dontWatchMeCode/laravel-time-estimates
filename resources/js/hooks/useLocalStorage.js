import { useState, useEffect, useCallback } from 'react';

/** @import {Dispatch, SetStateAction} from 'react' */

/**
 * @template T
 * @param {string} key
 * @param {T} defaultValue
 * @returns {[T, Dispatch<SetStateAction<T>>, () => void]}
 */
export function useLocalStorage(key, defaultValue) {
    const [value, setValue] = useState(() => {
        try {
            const saved = localStorage.getItem(key);
            return saved !== null ? JSON.parse(saved) : defaultValue;
        } catch (error) {
            console.warn(`Error reading localStorage key "${key}":`, error);
            return defaultValue;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.warn(`Error saving to localStorage key "${key}":`, error);
        }
    }, [key, value]);

    const remove = useCallback(() => {
        try {
            localStorage.removeItem(key);
            setValue(defaultValue);
        } catch (error) {
            console.warn(`Error removing localStorage key "${key}":`, error);
        }
    }, [key, defaultValue]);

    return [value, setValue, remove];
}
