import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

/**
 * @typedef {Object} FinalizeModalProps
 * @property {boolean} isOpen
 * @property {(open: boolean) => void} onClose
 * @property {() => void} onConfirm
 * @property {boolean} processing
 */

/**
 * Modal for finalizing an estimate.
 * @param {FinalizeModalProps} props
 */
export function FinalizeModal({ isOpen, onClose, onConfirm, processing }) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Finalize Estimate</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to finalize this estimate? It will be locked for all
                        members and no further changes can be made.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onClose(false)}>
                        Cancel
                    </Button>
                    <Button onClick={onConfirm} disabled={processing}>
                        Finalize & Lock
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Modal for unlocking a finalized estimate.
 * @param {FinalizeModalProps} props
 */
export function UnlockModal({ isOpen, onClose, onConfirm, processing }) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Unlock Estimate</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to unlock this estimate? It will become editable again
                        for all members.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onClose(false)}>
                        Cancel
                    </Button>
                    <Button onClick={onConfirm} disabled={processing}>
                        Unlock
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
