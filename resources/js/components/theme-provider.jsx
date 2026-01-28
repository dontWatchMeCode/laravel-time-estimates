import { createContext, useContext, useEffect, useState } from 'react';

/** @import {Dispatch, SetStateAction, ReactNode} from 'react' */

/**
 * @typedef {'light' | 'dark' | 'system'} Theme
 */

/**
 * @typedef {Object} ThemeContextValue
 * @property {Theme} theme
 * @property {(action: Theme | ((prevState: Theme) => Theme)) => void} setTheme
 */

const initialState = {
    theme: /** @type {Theme} */ ('system'),
    setTheme: /** @type {(theme: Theme) => void} */ (() => {}),
};

const ThemeProviderContext = createContext(initialState);

/**
 * @typedef {Object} ThemeProviderProps
 * @property {ReactNode} [children]
 * @property {Theme} [defaultTheme]
 * @property {string} [storageKey]
 */

/**
 * @param {ThemeProviderProps} props
 */
export function ThemeProvider({
    children,
    defaultTheme = 'system',
    storageKey = 'estimate-theme',
    ...props
}) {
    const [theme, setTheme] = useState(() => {
        const stored = localStorage.getItem(storageKey);
        return stored === 'light' || stored === 'dark' || stored === 'system'
            ? stored
            : defaultTheme;
    });

    const value = {
        theme,
        setTheme: (/** @type {Theme} */ theme) => {
            localStorage.setItem(storageKey, theme);
            setTheme(theme);
        },
    };

    return (
        <ThemeProviderContext.Provider {...props} value={value}>
            {children}
        </ThemeProviderContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeProviderContext);

    if (context === undefined) throw new Error('useTheme must be used within a ThemeProvider');

    return context;
};
