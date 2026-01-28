/** @import {ComponentPropsWithoutRef} from 'react' */

/**
 * @param {ComponentPropsWithoutRef<'p'> & { className?: string, message?: string | null }} props
 */
export default function InputError({ message, className = '', ...props }) {
    return message ? (
        <p {...props} className={'text-sm text-destructive ' + className}>
            {message}
        </p>
    ) : null;
}
