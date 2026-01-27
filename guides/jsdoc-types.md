# JSDoc Type Checking for React

Configure type safety for React components using JSDoc annotations without converting to TypeScript.

## Core Philosophy

Use pure `.js` / `.jsx` files with **JSDoc annotations**. This ensures code runs directly in the browser while maintaining full IDE type support and error checking.

---

## Configuration

This project's [`tsconfig.json`](../tsconfig.json) is already configured for JSDoc type checking. Key options (simplified):

```json
{
    "compilerOptions": {
        "allowJs": true,
        "checkJs": true,
        "strict": true,
        "noImplicitAny": true,
        "jsx": "react-jsx",
        "moduleResolution": "bundler",
        "noEmit": true,
        "baseUrl": ".",
        "paths": {
            "@/*": ["resources/js/*"]
        }
    },
    "include": ["resources/js/**/*"]
}
```

> **Note**: `baseUrl` is required for `paths` to work correctly. TypeScript 5.5+ is recommended for full JSDoc `@import` support.

---

## Coding Rules

### General Rules (`.js` / `.jsx` files)

- **Use JSDoc for all types**: Define variable types, function signatures, and complex objects using JSDoc comments.
- **Avoid TS-specific syntax**: Do not use `interface`, `type` aliases, or other TypeScript-only syntax in `.js` files.
- **Import types correctly**: Use TypeScript 5.5+ `@import` syntax (recommended - cleaner and better IDE support):

    ```javascript
    /** @import {ComponentPropsWithoutRef, RefObject} from 'react' */
    /** @import {PageProps} from '@inertiajs/react' */
    ```

    > **Legacy alternative**: Inline type imports still work with older TypeScript versions:

    ```javascript
    /** @typedef {import('react').ComponentPropsWithoutRef<'button'>} ButtonProps */
    ```

    > **Important**: This project defines types in [`resources/js/types/global.d.ts`](../resources/js/types/global.d.ts) via module augmentation, not exported type files. Do not create separate type definition files unless importing from external libraries.

---

## React Component Typing with JSDoc

### Typing Strategy

Use JSDoc for typing React components instead of converting files to `.ts`/`.tsx`. This maintains browser compatibility while providing full IDE support.

### Key Principles

1. **Standardize Inheritance**: For components wrapping native HTML elements, inherit standard attributes using `import('react').ComponentPropsWithoutRef<'element'>`.

2. **Local Scope Only**: All type definitions (`@typedef`) must reside **directly within the component file**. Do not use `global.d.ts` or `globalThis` for component-specific props.

3. **Export Pattern**: Keep `@typedef` separate from the function's JSDoc block to avoid redeclaring exported variables.

4. **React 19 Ref Pattern**: In React 19+, `ref` is a standard prop. You no longer need `forwardRef` for simple ref forwarding.

---

## Component Patterns

### Basic Component with Ref (React 19+)

```javascript
/** @import {ComponentPropsWithoutRef} from 'react' */

/**
 * @typedef {ComponentPropsWithoutRef<'input'> & { isFocused?: boolean }} InputProps
 */

/**
 * @param {InputProps} props
 */
export default function TextInput({ type = 'text', isFocused = false, ref, ...props }) {
    return (
        <input
            {...props}
            ref={ref}
            type={type}
            className="rounded-md border-border bg-background"
        />
    );
}
```

### Basic Component (No Ref Needed)

```javascript
/** @import {ComponentPropsWithoutRef} from 'react' */

/**
 * @typedef {ComponentPropsWithoutRef<'label'> & { value?: string }} LabelProps
 */

/**
 * @param {LabelProps} props
 */
export default function InputLabel({ value, className = '', children, ...props }) {
    return (
        <label {...props} className={`block text-sm font-medium text-foreground ${className}`}>
            {value ? value : children}
        </label>
    );
}
```

### Legacy: forwardRef Component (Pre-React 19)

> **Deprecated in React 19**: Use ref-as-prop pattern above instead. `forwardRef` is only needed for:
>
> - Components exposing custom imperative handles with `useImperativeHandle`
> - Component library compatibility with older React versions

```javascript
import { forwardRef } from 'react';

/** @import {ComponentPropsWithoutRef} from 'react' */

/**
 * @typedef {ComponentPropsWithoutRef<'input'>} InputProps
 */

/**
 * @param {InputProps & { isFocused?: boolean }} props
 * @param {import('react').ForwardedRef<HTMLInputElement>} ref
 */
const TextInput = forwardRef(function TextInput(
    { type = 'text', className = '', isFocused = false, ...props },
    ref
) {
    return (
        <input
            {...props}
            ref={ref}
            type={type}
            className={`rounded-md border-border bg-background ${className}`}
        />
    );
});

export default TextInput;
```

---

## Common HTML Element Types

```javascript
/**
 * @typedef {import('react').ComponentPropsWithoutRef<'label'>} LabelProps
 */

/**
 * @param {LabelProps & { value?: string }} props
 */
export default function InputLabel({ value, className = '', children, ...props }) {
    return (
        <label {...props} className={`block text-sm font-medium text-foreground ${className}`}>
            {value ? value : children}
        </label>
    );
}
```

### Button with Custom Props

```javascript
/** @import {ComponentPropsWithoutRef} from 'react' */

/**
 * @typedef {ComponentPropsWithoutRef<'button'> & {
 *   variant?: 'primary' | 'secondary' | 'danger',
 *   loading?: boolean
 * }} ButtonProps
 */

/**
 * @param {ButtonProps} props
 */
export default function Button({
    variant = 'primary',
    loading,
    children,
    className = '',
    disabled,
    ...props
}) {
    return (
        <button
            {...props}
            disabled={disabled || loading}
            className={`btn btn-${variant} ${disabled && 'opacity-25'} ${className}`}
        >
            {loading ? 'Loading...' : children}
        </button>
    );
}
```

### Legacy: forwardRef with Imperative Handle

> **Deprecated in React 19**: Use ref-as-prop pattern for simple ref forwarding. `forwardRef` is only needed when exposing custom imperative handles with `useImperativeHandle`.

```javascript
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

/** @import {ComponentPropsWithoutRef} from 'react' */

/**
 * @typedef {Object} TextInputHandle
 * @property {() => void} focus
 */

/**
 * @typedef {ComponentPropsWithoutRef<'input'> & { isFocused?: boolean }} InputProps
 */

/**
 * @param {InputProps} props
 * @param {import('react').ForwardedRef<TextInputHandle>} ref
 */
const TextInput = forwardRef(function TextInput(
    { type = 'text', className = '', isFocused = false, ...props },
    ref
) {
    /** @type {import('react').RefObject<HTMLInputElement | null>} */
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
            type={type}
            className={`rounded-md border-border bg-background ${className}`}
            ref={localRef}
        />
    );
});

export default TextInput;
```

---

## Common HTML Element Types

| Element      | Type Import                                            |
| ------------ | ------------------------------------------------------ |
| `<button>`   | `import('react').ComponentPropsWithoutRef<'button'>`   |
| `<input>`    | `import('react').ComponentPropsWithoutRef<'input'>`    |
| `<a>`        | `import('react').ComponentPropsWithoutRef<'a'>`        |
| `<label>`    | `import('react').ComponentPropsWithoutRef<'label'>`    |
| `<div>`      | `import('react').ComponentPropsWithoutRef<'div'>`      |
| `<form>`     | `import('react').ComponentPropsWithoutRef<'form'>`     |
| `<select>`   | `import('react').ComponentPropsWithoutRef<'select'>`   |
| `<textarea>` | `import('react').ComponentPropsWithoutRef<'textarea'>` |

---

## Common React Types

| Type                                                          | Usage                                                        |
| ------------------------------------------------------------- | ------------------------------------------------------------ |
| `import('react').ReactNode`                                   | Children, any renderable content                             |
| `import('react').ReactElement`                                | Specifically a React element                                 |
| `import('react').MouseEvent<HTMLButtonElement>`               | Event handlers                                               |
| `import('react').ChangeEvent<HTMLInputElement>`               | Input change events                                          |
| `import('react').FormEvent<HTMLFormElement>`                  | Form submit events                                           |
| `import('react').RefObject<HTMLInputElement \| null>`         | Ref objects (include `\| null` when initialized with `null`) |
| `import('react').Dispatch<import('react').SetStateAction<T>>` | setState function                                            |

### Inertia Page Props

Global Inertia types are defined in [`resources/js/types/global.d.ts`](../resources/js/types/global.d.ts) via module augmentation. For Inertia 2.0+, augment the `@inertiajs/core` module with `InertiaConfig`:

```typescript
// resources/js/types/global.d.ts
declare module '@inertiajs/core' {
    interface InertiaConfig {
        sharedPageProps: {
            auth: {
                user: {
                    id: number;
                    name: string;
                    email: string;
                    role: string;
                    isAdmin: boolean;
                    isManager: boolean;
                    canManageProjectTypes: boolean;
                    canManageUsers: boolean;
                    impersonatedBy: number | null;
                    email_notifications_enabled: boolean;
                } | null;
                isImpersonating: boolean;
            };
            flash: {
                success: string | null;
                error: string | null;
                status: string | null;
            };
            errors: Record<string, string>;
            [key: string]: any;
        };
    }
}
```

This means `usePage()` is **automatically typed** — no JSDoc annotation needed:

```javascript
import { usePage } from '@inertiajs/react';

// ✅ Automatically typed via module augmentation in global.d.ts
const { props } = usePage();

// props.auth.user has full type support for isAdmin, role, etc.
```

If you need to extend with **page-specific props**, use a type cast:

```javascript
/**
 * @typedef {Object} LocalProps
 * @property {string} customData
 */

// Cast the result to include local props
const { props } = /** @type {{ props: import('@inertiajs/react').PageProps & LocalProps }} */ (
    usePage()
);
```

### Inertia useForm Typing

The `useForm` hook from Inertia provides form handling. No explicit JSDoc is needed - TypeScript infers types from the initial data:

```javascript
import { useForm } from '@inertiajs/react';

const form = useForm({
    title: '',
    description: '',
    is_active: true,
});

// form.data, form.setData, form.post, etc. are all automatically typed
form.setData('title', 'New Title');
```

### Type Casting

Sometimes you need to cast a variable to a specific type. Use the `@type` annotation within parentheses:

```javascript
const element = /** @type {HTMLInputElement} */ (event.target);
```

### Optional Props and Nullability

Use bracket syntax `[propName]` for optional properties and `| null` for nullable values:

```javascript
/**
 * @typedef {Object} UserProps
 * @property {string} name - Required property
 * @property {string} [nickname] - Optional property (bracket syntax)
 * @property {string} [bio] - Optional property (bracket syntax)
 * @property {string | null} avatarUrl - Required but can be null
 * @property {string} [description] - Optional (implicitly undefined when not provided)
 */
```

> **Note**: The `{string?}` syntax is **not valid JSDoc**. Always use `[propName]` for optional properties. Do not add `| undefined` - bracket notation already implies the property can be undefined.

### Typing Hooks

When using hooks like `useState` or `useRef`, JSDoc can provide types for the state:

```javascript
/** @import {Dispatch, SetStateAction, RefObject, RefCallback} from 'react' */

/** @type {[User | null, Dispatch<SetStateAction<User | null>>]} */
const [user, setUser] = useState(null);

/** @type {RefObject<HTMLInputElement | null>} */
const inputRef = useRef(null);

// React 19 also supports RefCallback for ref changes:
/** @type {RefCallback<HTMLDivElement>} */
const onRefChange = (node) => {
    if (node) {
        // node is defined and is of type HTMLDivElement
    }
};
```

> **Note**: When using `useRef(null)`, include `| null` in the type annotation since the ref starts as `null`. This matches React 19's DOM ref behavior more closely.

### Generic Types

You can use `@template` to define generic functions:

```javascript
/**
 * @template T
 * @param {T[]} items
 * @param {(item: T) => boolean} predicate
 * @returns {T | undefined}
 */
function findItem(items, predicate) {
    return items.find(predicate);
}
```

### Suppressing Errors

If you encounter a false positive from the type checker that you can't resolve, use `@ts-ignore` or `@ts-expect-error`:

```javascript
// @ts-expect-error - Third party library missing types
const result = legacyLib.doSomething();
```

---

## Best Practices

### Inherit Native Element Props

Ensure your JSDoc types correctly extend the native element props:

```javascript
// ❌ Missing native props - onClick, disabled, etc. won't be typed
/**
 * @param {{ className?: string }} props
 */

// ✅ Inherits all button props
/**
 * @typedef {import('react').ComponentPropsWithoutRef<'button'>} ButtonProps
 */

/**
 * @param {ButtonProps & { className?: string }} props
 */
```

### Separate Type Definitions from Function Docs

Keep `@typedef` separate from the function's JSDoc block to avoid redeclaring exported variables:

```javascript
// ❌ Combined - can cause issues (e.g., "Cannot redeclare exported variable 'default'")
/**
 * @typedef {Object} MyProps
 * @property {string} name
 * @param {MyProps} props
 */
export default function MyComponent({ name }) { ... }

// ✅ Correct pattern - separated
/**
 * @typedef {Object} MyProps
 * @property {string} name
 */

/**
 * @param {MyProps} props
 */
export default function MyComponent({ name }) { ... }
```

### Use Path Aliases

Use the `@/*` path alias for imports:

```javascript
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
```

> **Note**: For project-specific types, define them in [`resources/js/types/global.d.ts`](../resources/js/types/global.d.ts) via module augmentation, not separate type files.

### Type Checking Commands

Run type checking with:

```bash
ddev npm run typecheck
```

Or check specific files in your IDE by opening them - TypeScript will automatically check `.jsx` files with JSDoc annotations.
