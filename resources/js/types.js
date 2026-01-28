/**
 * @typedef {import('react').ReactNode} ReactNode
 * @typedef {import('react').ReactElement} ReactElement
 * @typedef {import('react').ComponentPropsWithoutRef<'button'>} ButtonProps
 * @typedef {import('react').ComponentPropsWithoutRef<'input'>} InputProps
 * @typedef {import('react').ComponentPropsWithoutRef<'div'>} DivProps
 * @typedef {import('react').ComponentPropsWithoutRef<'label'>} LabelProps
 * @typedef {import('react').ComponentPropsWithoutRef<'a'>} LinkProps
 * @typedef {import('react').ComponentPropsWithoutRef<'select'>} SelectProps
 * @typedef {import('react').ComponentPropsWithoutRef<'textarea'>} TextareaProps
 * @typedef {import('react').ComponentPropsWithoutRef<'table'>} TableProps
 * @typedef {import('react').ComponentPropsWithoutRef<'thead'>} TheadProps
 * @typedef {import('react').ComponentPropsWithoutRef<'tbody'>} TbodyProps
 * @typedef {import('react').ComponentPropsWithoutRef<'tr'>} TrProps
 * @typedef {import('react').ComponentPropsWithoutRef<'th'>} ThProps
 * @typedef {import('react').ComponentPropsWithoutRef<'td'>} TdProps
 * @typedef {import('react').MouseEvent<HTMLButtonElement>} ButtonMouseEvent
 * @typedef {import('react').ChangeEvent<HTMLInputElement>} InputChangeEvent
 * @typedef {import('react').FormEvent<HTMLFormElement>} FormEvent
 * @typedef {import('react').Dispatch<import('react').SetStateAction<any>>} SetStateAction
 * @typedef {import('react').RefObject<HTMLInputElement | null>} InputRefObject

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {string} role
 * @property {boolean} isAdmin
 * @property {boolean} isManager
 * @property {boolean} canManageUsers
 * @property {boolean} canManageProjectTypes
 * @property {boolean} canAssign
 * @property {boolean} canFinalize
 * @property {boolean} canChangeTags
 * @property {boolean} canEnforceBlindEstimation
 * @property {boolean} canUpdateProjectDetails
 */

/**
 * @typedef {Object} Estimate
 * @property {number} id
 * @property {string} title
 * @property {string} client_name
 * @property {string} status
 * @property {string|null} hourly_rate
 * @property {number|null} buffer_factor
 * @property {boolean} is_blind
 * @property {Array<any>} tags
 * @property {number|null} project_type_id
 * @property {string} estimate_type
 * @property {Array<any>} rows
 * @property {Array<any>} assignedUsers
 */

/**
 * @typedef {Object} ProjectType
 * @property {number} id
 * @property {string} name
 * @property {string} color
 */

/**
 * @typedef {Object} Tag
 * @property {number} id
 * @property {string} name
 * @property {string} color
 */

/**
 * @typedef {Object} ModalProps
 * @property {boolean} isOpen
 * @property {(open: boolean) => void} onOpenChange
 * @property {string} [title]
 */

/**
 * @typedef {Object} FormProps
 * @property {Record<string, any>} data
 * @property {(key: string, value: any) => void} setData
 * @property {Record<string, string>} errors
 * @property {boolean} processing
 * @property {(e: FormEvent) => void} onSubmit
 * @property {(key: string) => void} [reset]
 */

/**
 * @typedef {Object} SelectOption
 * @property {string|number} value
 * @property {string} label
 */
