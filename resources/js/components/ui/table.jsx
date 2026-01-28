import * as React from 'react';

import { cn } from '@/lib/utils';

/** @import {ComponentPropsWithoutRef} from 'react' */

const Table = React.forwardRef(
    (
        /** @type {ComponentPropsWithoutRef<'table'> & { className?: string }} */
        { className, ...props },
        ref
    ) => (
        <div className="relative w-full overflow-auto">
            <table
                ref={ref}
                className={cn('w-full caption-bottom text-sm', className)}
                {...props}
            />
        </div>
    )
);
Table.displayName = 'Table';

const TableHeader = React.forwardRef(
    (
        /** @type {ComponentPropsWithoutRef<'thead'> & { className?: string }} */
        { className, ...props },
        ref
    ) => <thead ref={ref} className={cn('[&_tr]:border-b', className)} {...props} />
);
TableHeader.displayName = 'TableHeader';

const TableBody = React.forwardRef(
    (
        /** @type {ComponentPropsWithoutRef<'tbody'> & { className?: string }} */
        { className, ...props },
        ref
    ) => <tbody ref={ref} className={cn('[&_tr:last-child]:border-0', className)} {...props} />
);
TableBody.displayName = 'TableBody';

const TableFooter = React.forwardRef(
    (
        /** @type {ComponentPropsWithoutRef<'tfoot'> & { className?: string }} */
        { className, ...props },
        ref
    ) => (
        <tfoot
            ref={ref}
            className={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', className)}
            {...props}
        />
    )
);
TableFooter.displayName = 'TableFooter';

const TableRow = React.forwardRef(
    (
        /** @type {ComponentPropsWithoutRef<'tr'> & { className?: string }} */
        { className, ...props },
        ref
    ) => (
        <tr
            ref={ref}
            className={cn(
                'border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted',
                className
            )}
            {...props}
        />
    )
);
TableRow.displayName = 'TableRow';

const TableHead = React.forwardRef(
    (
        /** @type {ComponentPropsWithoutRef<'th'> & { className?: string }} */
        { className, ...props },
        ref
    ) => (
        <th
            ref={ref}
            className={cn(
                'h-10 px-2 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
                className
            )}
            {...props}
        />
    )
);
TableHead.displayName = 'TableHead';

const TableCell = React.forwardRef(
    (
        /** @type {ComponentPropsWithoutRef<'td'> & { className?: string }} */
        { className, ...props },
        ref
    ) => (
        <td
            ref={ref}
            className={cn(
                'p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
                className
            )}
            {...props}
        />
    )
);
TableCell.displayName = 'TableCell';

const TableCaption = React.forwardRef(
    (
        /** @type {ComponentPropsWithoutRef<'caption'> & { className?: string }} */
        { className, ...props },
        ref
    ) => (
        <caption
            ref={ref}
            className={cn('mt-4 text-sm text-muted-foreground', className)}
            {...props}
        />
    )
);
TableCaption.displayName = 'TableCaption';

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption };
