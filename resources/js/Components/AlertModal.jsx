import Modal from './Modal';
import PrimaryButton from './PrimaryButton';

export default function AlertModal({
    show = false,
    onClose = () => {},
    title = 'Alert',
    message = '',
    confirmButtonText = 'OK',
}) {
    return (
        <Modal show={show} onClose={onClose} maxWidth="sm">
            <div className="p-6">
                <h3 className="text-lg font-semibold text-foreground">
                    {title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                    {message}
                </p>
                <div className="mt-4 flex justify-end">
                    <PrimaryButton onClick={onClose}>
                        {confirmButtonText}
                    </PrimaryButton>
                </div>
            </div>
        </Modal>
    );
}
