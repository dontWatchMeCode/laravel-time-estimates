import { useState, useEffect, useCallback } from 'react';

/**
 * A hook for persisting state to localStorage.
 * 
 * @param {string} key - The localStorage key
 * @param {*} defaultValue - The default value if no value exists in localStorage
 * @returns {[*, function]} - The current value and a setter function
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
