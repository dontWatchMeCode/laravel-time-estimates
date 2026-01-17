export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-border bg-background text-primary shadow-sm focus:ring-primary ' +
                className
            }
        />
    );
}
