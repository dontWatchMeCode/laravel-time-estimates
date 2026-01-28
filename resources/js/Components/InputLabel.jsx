/** @import {ComponentPropsWithoutRef} from 'react' */

/**
 * @typedef {ComponentPropsWithoutRef<'label'> & { value?: string }} LabelProps
 */

/**
 * @param {LabelProps} props
 */
export default function InputLabel({ value, className = '', children, ...props }) {
    return (
        <label {...props} className={`block text-sm font-medium text-foreground ` + className}>
            {value ? value : children}
        </label>
    );
}
