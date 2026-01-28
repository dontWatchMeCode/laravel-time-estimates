'use client';
import * as React from 'react';
import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group';

import { cn } from '@/lib/utils';
import { toggleVariants } from '@/components/ui/toggle';

const ToggleGroupContext = React.createContext({
    size: 'default',
    variant: 'default',
});

/**
 * @typedef {import('react').ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root> & {
 *   className?: string
 *   variant?: 'default' | 'outline'
 *   size?: 'default' | 'sm' | 'lg'
 * }} ToggleGroupProps
 */

/**
 * @type {React.ForwardRefExoticComponent<ToggleGroupProps>}
 */
const ToggleGroup = React.forwardRef(({ className, variant, size, children, ...props }, ref) => (
    <ToggleGroupPrimitive.Root
        ref={ref}
        className={cn('flex items-center justify-center gap-1', className)}
        {...props}
    >
        <ToggleGroupContext.Provider
            value={{
                variant: /** @type {'default' | 'outline'} */ (variant || 'default'),
                size: /** @type {'default' | 'sm' | 'lg'} */ (size || 'default'),
            }}
        >
            {children}
        </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
));

ToggleGroup.displayName = ToggleGroupPrimitive.Root.displayName;

/**
 * @typedef {import('react').ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item> & {
 *   className?: string
 *   variant?: 'default' | 'outline'
 *   size?: 'default' | 'sm' | 'lg'
 * }} ToggleGroupItemProps
 */

/**
 * @type {React.ForwardRefExoticComponent<ToggleGroupItemProps>}
 */
const ToggleGroupItem = React.forwardRef(
    ({ className, children, variant, size, value, ...props }, ref) => {
        const context = React.useContext(ToggleGroupContext);

        return (
            <ToggleGroupPrimitive.Item
                ref={ref}
                value={value}
                className={cn(
                    toggleVariants({
                        variant: /** @type {'default' | 'outline'} */ (context.variant || variant),
                        size: /** @type {'default' | 'sm' | 'lg'} */ (context.size || size),
                    }),
                    className
                )}
                {...props}
            >
                {children}
            </ToggleGroupPrimitive.Item>
        );
    }
);

ToggleGroupItem.displayName = ToggleGroupPrimitive.Item.displayName;

export { ToggleGroup, ToggleGroupItem };
