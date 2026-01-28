import { route as ziggyRoute } from 'ziggy-js';

declare global {
    const route: typeof ziggyRoute;

    interface ImportMetaEnv {
        VITE_APP_NAME: string;
    }

    interface ImportMeta {
        env: ImportMetaEnv;
        glob(pattern: string): Record<string, () => Promise<any>>;
    }
}

declare module '@inertiajs/core' {
    interface InertiaConfig {
        sharedPageProps: {
            auth: {
                user: {
                    id: number;
                    name: string;
                    email: string;
                    role: string;
                    isAdmin: boolean;
                    isManager: boolean;
                    canManageProjectTypes: boolean;
                    canManageUsers: boolean;
                    impersonatedBy: number | null;
                    email_notifications_enabled: boolean;
                } | null;
                isImpersonating: boolean;
            };
            flash: {
                success: string | null;
                error: string | null;
                status: string | null;
            };
            errors: Record<string, string>;
            [key: string]: any;
        };
    }
}

export {};
