import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

/**
 * @typedef {Object} ConfirmModalProps
 * @property {boolean} [show]
 * @property {() => void} [onClose]
 * @property {string} [title]
 * @property {string} [message]
 * @property {string} [confirmButtonText]
 * @property {string} [cancelButtonText]
 * @property {boolean} [isDestructive]
 * @property {() => void} [onConfirm]
 */

/**
 * @param {ConfirmModalProps} props
 */
export default function ConfirmModal({
    show = false,
    onClose = () => {},
    onConfirm = () => {},
    title = 'Confirm',
    message = '',
    confirmButtonText = 'Confirm',
    cancelButtonText = 'Cancel',
    isDestructive = false,
}) {
    const handleConfirm = async () => {
        await onConfirm();
        onClose();
    };

    return (
        <Dialog open={show} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{message}</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        {cancelButtonText}
                    </Button>
                    <Button
                        variant={isDestructive ? 'destructive' : 'default'}
                        onClick={handleConfirm}
                    >
                        {confirmButtonText}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
