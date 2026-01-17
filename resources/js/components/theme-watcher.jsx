import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { useTheme } from '@/components/theme-provider';

export default function ThemeWatcher() {
    const { theme } = useTheme();
    const page = usePage();

    useEffect(() => {
        const root = window.document.documentElement;
        const isGuestPage = page?.component?.startsWith('Auth/');

        root.classList.remove('light', 'dark');

        if (isGuestPage) {
            root.classList.add('light');
            return;
        }

        if (theme === 'system') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            root.classList.add(systemTheme);
            return;
        }

        root.classList.add(theme);
    }, [theme, page?.component]);

    return null;
}
