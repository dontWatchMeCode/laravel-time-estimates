import { Transition } from '@headlessui/react';
import { Link } from '@inertiajs/react';
import { createContext, useContext, useState } from 'react';

/** @import {ComponentPropsWithoutRef, ReactNode, Dispatch, SetStateAction} from 'react' */

/** @import {Method} from '@inertiajs/core' */

const DropDownContext = createContext({
    open: false,
    setOpen: /** @type {Dispatch<SetStateAction<boolean>>} */ (() => {}),
    toggleOpen: () => {},
});

/**
 * @typedef {Object} DropdownContextType
 * @property {boolean} open
 * @property {Dispatch<SetStateAction<boolean>>} setOpen
 * @property {() => void} toggleOpen
 */

/**
 * @param {{ children?: ReactNode }} props
 */
const Dropdown = ({ children }) => {
    const [open, setOpen] = useState(false);

    const toggleOpen = () => {
        setOpen((previousState) => !previousState);
    };

    return (
        <DropDownContext.Provider value={{ open, setOpen, toggleOpen }}>
            <div className="relative">{children}</div>
        </DropDownContext.Provider>
    );
};

/**
 * @param {{ children?: ReactNode }} props
 */
const Trigger = ({ children }) => {
    const { open, setOpen, toggleOpen } = useContext(DropDownContext);

    return (
        <>
            <div onClick={toggleOpen}>{children}</div>

            {open && <div className="fixed inset-0 z-40" onClick={() => setOpen(false)}></div>}
        </>
    );
};

/**
 * @typedef {Object} ContentProps
 * @property {'left' | 'right'} [align]
 * @property {string} [width]
 * @property {string} [contentClasses]
 * @property {ReactNode} children
 */

/**
 * @param {ContentProps} props
 */
const Content = ({
    align = 'right',
    width = '48',
    contentClasses = 'py-1 bg-card border border-border',
    children,
}) => {
    const { open, setOpen } = useContext(DropDownContext);

    let alignmentClasses = 'origin-top';

    if (align === 'left') {
        alignmentClasses = 'ltr:origin-top-left rtl:origin-top-right start-0';
    } else if (align === 'right') {
        alignmentClasses = 'ltr:origin-top-right rtl:origin-top-left end-0';
    }

    let widthClasses = '';

    if (width === '48') {
        widthClasses = 'w-48';
    }

    return (
        <>
            <Transition
                show={open}
                enter="transition ease-out duration-200"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
            >
                <div
                    className={`absolute z-50 mt-2 rounded-md shadow-lg ${alignmentClasses} ${widthClasses}`}
                    onClick={() => setOpen(false)}
                >
                    <div
                        className={`rounded-md ring-1 ring-black ring-opacity-5 ` + contentClasses}
                    >
                        {children}
                    </div>
                </div>
            </Transition>
        </>
    );
};

/**
 * @typedef {Object} DropdownLinkProps
 * @property {string} [className]
 * @property {ReactNode} [children]
 * @property {string} [href]
 * @property {Method} [method]
 * @property {import('react').ElementType} [as]
 */

/**
 * @param {DropdownLinkProps} props
 */
const DropdownLink = ({ className = '', children, ...props }) => {
    return (
        <Link
            {...props}
            className={
                'block w-full px-4 py-2 text-start text-sm leading-5 text-muted-foreground transition duration-150 ease-in-out hover:bg-accent hover:text-foreground focus:bg-accent focus:outline-none ' +
                className
            }
        >
            {children}
        </Link>
    );
};

Dropdown.Trigger = Trigger;
Dropdown.Content = Content;
Dropdown.Link = DropdownLink;

export default Dropdown;
