import { Toaster as SonnerToaster, toast } from 'sonner';
import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';

export default function Toaster() {
    const { flash } = usePage().props;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
        if (flash?.status) {
            toast.success(flash.status);
        }
    }, [flash]);

    return <SonnerToaster position="top-right" richColors />;
}
