import { route as ziggyRoute } from 'ziggy-js';
import { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, LabelHTMLAttributes } from 'react';

declare global {
    const route: typeof ziggyRoute;

    interface ImportMetaEnv {
        VITE_APP_NAME: string;
    }

    interface ImportMeta {
        env: ImportMetaEnv;
        glob(pattern: string): Record<string, () => Promise<any>>;
    }
}

declare module '@inertiajs/react' {
    import { ReactNode } from 'react';

    interface PageProps {
        auth: {
            user: {
                id: number;
                name: string;
                email: string;
                isAdmin: boolean;
                isManager: boolean;
            };
        };
        errors?: Record<string, string>;
        [key: string]: any;
    }

    interface SharedProps {
        auth: PageProps['auth'];
        errors?: PageProps['errors'];
        [key: string]: any;
    }

    function usePage(): {
        props: SharedProps;
        url: {
            component: string;
            props: SharedProps;
            url: string;
            version: string;
        };
        component: string;
        url: string;
        version: string;
    };
}

declare module 'react' {
    interface ForwardRefExoticComponent<P> {
        displayName?: string;
    }
}

declare module '@/components/ui/button' {
    interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
        variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
        size?: 'default' | 'sm' | 'lg' | 'icon';
        asChild?: boolean;
        className?: string;
        children?: ReactNode;
    }
    export const Button: React.ForwardRefExoticComponent<
        ButtonProps & React.RefAttributes<HTMLButtonElement>
    >;
    export const buttonVariants: any;
}

declare module '@/components/ui/input' {
    interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
        className?: string;
    }
    export const Input: React.ForwardRefExoticComponent<
        InputProps & React.RefAttributes<HTMLInputElement>
    >;
}

declare module '@/components/ui/label' {
    interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
        className?: string;
        children?: ReactNode;
    }
    export const Label: React.ForwardRefExoticComponent<
        LabelProps & React.RefAttributes<HTMLLabelElement>
    >;
}

declare module '@/components/ui/dialog' {
    interface DialogProps {
        open?: boolean;
        onOpenChange?: (open: boolean) => void;
        children?: ReactNode;
    }
    interface DialogContentProps {
        children?: ReactNode;
        className?: string;
    }
    export const Dialog: React.ForwardRefExoticComponent<
        DialogProps & React.RefAttributes<HTMLDivElement>
    >;
    export const DialogContent: React.FC<DialogContentProps>;
    export const DialogDescription: React.FC<{ children?: ReactNode; className?: string }>;
    export const DialogFooter: React.FC<{ children?: ReactNode; className?: string }>;
    export const DialogHeader: React.FC<{ children?: ReactNode; className?: string }>;
    export const DialogTitle: React.FC<{ children?: ReactNode; className?: string }>;
    export const DialogTrigger: React.FC<{ children?: ReactNode; asChild?: boolean }>;
}

declare module '@/components/ui/table' {
    interface TableProps {
        children?: ReactNode;
        className?: string;
    }
    interface TableBodyProps {
        children?: ReactNode;
        className?: string;
    }
    interface TableCellProps {
        children?: ReactNode;
        className?: string;
        colSpan?: number;
    }
    interface TableHeadProps {
        children?: ReactNode;
        className?: string;
    }
    interface TableHeaderProps {
        children?: ReactNode;
        className?: string;
    }
    interface TableRowProps {
        children?: ReactNode;
        className?: string;
    }
    export const Table: React.FC<TableProps>;
    export const TableBody: React.FC<TableBodyProps>;
    export const TableCell: React.FC<TableCellProps>;
    export const TableHead: React.FC<TableHeadProps>;
    export const TableHeader: React.FC<TableHeaderProps>;
    export const TableRow: React.FC<TableRowProps>;
}

declare module '@/components/ui/select' {
    interface SelectProps {
        value?: string;
        onValueChange?: (value: string) => void;
        children?: ReactNode;
        disabled?: boolean;
    }
    interface SelectContentProps {
        children?: ReactNode;
    }
    interface SelectItemProps {
        children?: ReactNode;
        value: string;
    }
    interface SelectTriggerProps {
        children?: ReactNode;
        className?: string;
    }
    export const Select: React.FC<SelectProps>;
    export const SelectContent: React.FC<SelectContentProps>;
    export const SelectItem: React.FC<SelectItemProps>;
    export const SelectTrigger: React.FC<SelectTriggerProps>;
    export const SelectValue: React.FC<{ placeholder?: string }>;
}

declare module '@/components/ui/badge' {
    interface BadgeProps {
        variant?: 'default' | 'secondary' | 'destructive' | 'outline';
        className?: string;
        children?: ReactNode;
    }
    export const Badge: React.FC<BadgeProps>;
}

declare module '@/components/ui/card' {
    export const Card: React.FC<{ children?: ReactNode; className?: string }>;
    export const CardContent: React.FC<{ children?: ReactNode; className?: string }>;
    export const CardHeader: React.FC<{ children?: ReactNode; className?: string }>;
    export const CardTitle: React.FC<{ children?: ReactNode; className?: string }>;
}

declare module '@/components/ui/textarea' {
    interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
        className?: string;
    }
    export const Textarea: React.ForwardRefExoticComponent<
        TextareaProps & React.RefAttributes<HTMLTextAreaElement>
    >;
}

declare module '@/components/ui/switch' {
    interface SwitchProps {
        checked?: boolean;
        onCheckedChange?: (checked: boolean) => void;
        disabled?: boolean;
        className?: string;
        children?: ReactNode;
    }
    export const Switch: React.FC<SwitchProps>;
}

declare module '@/components/ui/tooltip' {
    export const Tooltip: React.FC<{ children: ReactNode }>;
    export const TooltipContent: React.FC<{ children: ReactNode }>;
    export const TooltipProvider: React.FC<{ children: ReactNode }>;
    export const TooltipTrigger: React.FC<{ children: ReactNode; asChild?: boolean }>;
}

declare module '@/components/ui/popover' {
    export const Popover: React.FC<{ children: ReactNode }>;
    export const PopoverContent: React.FC<{ children: ReactNode }>;
    export const PopoverTrigger: React.FC<{ children: ReactNode }>;
}

declare module '@/components/ui/toggle-group' {
    export const ToggleGroup: React.FC<{ children: ReactNode }>;
    export const ToggleGroupItem: React.FC<{ children: ReactNode; value: string }>;
}

declare module '@tanstack/react-query' {
    interface UseQueryResult<TData> {
        data: TData | undefined;
        isLoading: boolean;
        error: Error | null;
        invalidate: (filters?: any) => void;
    }

    export function useQuery<TData>(options: any): UseQueryResult<TData>;
    export function useQueryClient(): {
        invalidateQueries: (key: readonly unknown[], filters?: any) => void;
    };
    export const QueryClient: any;
    export const QueryClientProvider: React.FC<{ client: any; children: ReactNode }>;
}

declare module '@/Components/Dropdown' {
    interface DropdownProps {
        children: ReactNode;
    }
    interface TriggerProps {
        children: ReactNode;
    }
    interface ContentProps {
        align?: string;
        width?: string;
        contentClasses?: string;
        children: ReactNode;
    }
    interface DropdownLinkProps {
        className?: string;
        children: ReactNode;
    }
    const Dropdown: React.FC<DropdownProps> & {
        Trigger: React.FC<TriggerProps>;
        Content: React.FC<ContentProps>;
        Link: React.FC<DropdownLinkProps>;
    };
    export default Dropdown;
}

declare module '@/Components/SecondaryButton' {
    interface SecondaryButtonProps {
        type?: 'button' | 'submit' | 'reset';
        className?: string;
        disabled?: boolean;
        children?: ReactNode;
    }
    const SecondaryButton: React.ForwardRefExoticComponent<
        SecondaryButtonProps & React.RefAttributes<HTMLButtonElement>
    >;
    export default SecondaryButton;
}

declare module '@/Components/TextInput' {
    interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
        type?: string;
        className?: string;
        isFocused?: boolean;
    }
    const TextInput: React.ForwardRefExoticComponent<
        TextInputProps & React.RefAttributes<HTMLInputElement>
    >;
    export default TextInput;
}

export {};
