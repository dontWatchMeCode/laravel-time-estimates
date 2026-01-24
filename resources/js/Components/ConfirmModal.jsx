import Modal from './Modal';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';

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
    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="sm">
            <div className="p-6">
                <h3 className="text-lg font-semibold text-foreground">
                    {title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                    {message}
                </p>
                <div className="mt-4 flex justify-end gap-2">
                    <SecondaryButton onClick={onClose}>
                        {cancelButtonText}
                    </SecondaryButton>
                    <PrimaryButton onClick={handleConfirm}>
                        {confirmButtonText}
                    </PrimaryButton>
                </div>
            </div>
        </Modal>
    );
}
