import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { useEffect } from 'react';
import { useTheme } from '@/components/theme-provider';

export default function GuestLayout({ children }) {
    const { theme } = useTheme();

    useEffect(() => {
        const root = window.document.documentElement;
        
        // Force light mode on mount
        root.classList.remove('dark');
        root.classList.add('light');

        return () => {
            // Restore actual theme on unmount
            root.classList.remove('light', 'dark');
            
            if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                root.classList.add('dark');
            } else {
                root.classList.add('light');
            }
        };
    }, [theme]);

    return (
        <div className="flex min-h-screen flex-col items-center bg-gray-100 pt-6 sm:justify-center sm:pt-0">
            <div>
                <Link href="/">
                    <ApplicationLogo className="h-20 w-20 fill-current text-gray-500" />
                </Link>
            </div>

            <div className="mt-6 w-full overflow-hidden bg-white px-6 py-4 shadow-md sm:max-w-md sm:rounded-lg">
                {children}
            </div>
        </div>
    );
}
