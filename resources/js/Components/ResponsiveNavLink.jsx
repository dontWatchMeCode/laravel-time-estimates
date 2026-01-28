import { Link } from '@inertiajs/react';

/** @import {ComponentPropsWithoutRef, ReactNode} from 'react' */

/**
 * @typedef {Object} ResponsiveNavLinkProps
 * @property {boolean} [active]
 * @property {string} [className]
 * @property {ReactNode} children
 * @property {string} href
 * @property {import('@inertiajs/core').Method} [method]
 * @property {import('react').ElementType} [as]
 */

/**
 * @param {ResponsiveNavLinkProps} props
 */
export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    href,
    method,
}) {
    return (
        <Link
            href={href}
            method={method}
            className={`flex w-full items-start border-l-4 py-2 pe-4 ps-3 ${
                active
                    ? 'border-primary bg-primary/10 text-primary focus:border-primary focus:bg-primary/20 focus:text-primary'
                    : 'border-transparent text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground focus:border-border focus:bg-accent focus:text-foreground'
            } text-base font-medium transition duration-150 ease-in-out focus:outline-none ${className}`}
        >
            {children}
        </Link>
    );
}
