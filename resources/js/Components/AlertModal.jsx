import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export default function AlertModal({
    show = false,
    onClose = () => {},
    title = 'Alert',
    message = '',
    confirmButtonText = 'OK',
}) {
    return (
        <Dialog open={show} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{message}</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button onClick={onClose}>{confirmButtonText}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
