import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

/** @import {ComponentPropsWithoutRef, RefObject} from 'react' */

/**
 * @typedef {Object} TextInputHandle
 * @property {() => void} focus
 */

/**
 * @typedef {ComponentPropsWithoutRef<'input'> & { isFocused?: boolean }} InputProps
 */

const TextInput = forwardRef(
    /** @type {import('react').ForwardRefRenderFunction<TextInputHandle, InputProps>} */
    function TextInput(
        /** @type {InputProps} */
        { type = 'text', className = '', isFocused = false, ...props },
        ref
    ) {
        /** @type {RefObject<HTMLInputElement | null>} */
        const localRef = useRef(null);

        useImperativeHandle(ref, () => ({
            focus: () => localRef.current?.focus(),
        }));

        useEffect(() => {
            if (isFocused) {
                localRef.current?.focus();
            }
        }, [isFocused]);

        return (
            <input
                {...props}
                ref={localRef}
                type={type}
                className={
                    'rounded-md border-border bg-background text-foreground shadow-sm focus:border-primary focus:ring-primary ' +
                    className
                }
            />
        );
    }
);

export default TextInput;
