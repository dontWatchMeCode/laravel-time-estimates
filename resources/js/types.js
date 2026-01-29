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
 * @typedef {'draft' | 'finalized'} EstimateStatus
 * @typedef {'rough' | 'detailed'} EstimateType
 * @typedef {'hour' | 'day'} TimeUnit
 * @typedef {'assigned' | 'reviewer' | 'observer'} AssignedUserRole
 */

/**
 * @typedef {Object} EstimateInput
 * @property {number} id
 * @property {number} estimate_row_id
 * @property {number} user_id
 * @property {number} [hours]
 * @property {number} [hours_from]
 * @property {number} [hours_to]
 * @property {boolean} is_range
 * @property {TimeUnit} unit
 * @property {number} confidence
 * @property {string} created_at
 * @property {string} updated_at
 * @property {{ id: number; name: string; }} [user]
 */

/**
 * @typedef {Object} EstimateRow
 * @property {number} id
 * @property {number} estimate_id
 * @property {string} title
 * @property {string} [description]
 * @property {number} order
 * @property {boolean} is_suggested
 * @property {EstimateInput[]} [inputs]
 */

/**
 * @typedef {Object} AssignedUser
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {{ role: AssignedUserRole; assigned_at: string; assigned_by: number; }} pivot
 */

/**
 * @typedef {Object} Estimate
 * @property {number} id
 * @property {string} title
 * @property {string} client_name
 * @property {EstimateStatus} status
 * @property {EstimateType} estimate_type
 * @property {boolean} is_blind
 * @property {string} [hourly_rate]
 * @property {number} [buffer_factor]
 * @property {number} [total_hours]
 * @property {Tag[]} [tags]
 * @property {number} [project_type_id]
 * @property {ProjectType} [project_type]
 * @property {EstimateRow[]} [rows]
 * @property {AssignedUser[]} [assignedUsers]
 * @property {{ id: number; name: string; email: string; }} [user]
 * @property {{ id: number; title: string; }} [parent]
 * @property {Array<{ id: number; title: string; }>} [children]
 * @property {string} created_at
 * @property {string} updated_at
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
 * Generic form data type for Inertia useForm hook
 * @template T
 * @typedef {Object} InertiaForm
 * @property {T} data
 * @property {<K extends keyof T>(key: K, value: T[K]) => void} setData
 * @property {Record<string, string>} errors
 * @property {boolean} processing
 * @property {() => void} reset
 * @property {(url: string, options?: object) => void} post
 * @property {(url: string, options?: object) => void} put
 * @property {(url: string, options?: object) => void} patch
 * @property {(url: string, options?: object) => void} delete
 */

/**
 * @typedef {Object} FormProps
 * @property {Record<string, unknown>} data
 * @property {(key: string, value: unknown) => void} setData
 * @property {Record<string, string>} errors
 * @property {boolean} processing
 * @property {(e: import('react').FormEvent<HTMLFormElement>) => void} onSubmit
 * @property {(key: string) => void} [reset]
 */

/**
 * @typedef {Object} SelectOption
 * @property {string|number} value
 * @property {string} label
 */
