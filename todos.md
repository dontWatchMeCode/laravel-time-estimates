# Feature Roadmap - Laravel Time Estimates

## Completed

- [x] **Add JSDoc type annotations to Profile pages**
    - ✅ Fixed: UpdateProfileInformationForm.jsx (props type definition)
    - ✅ Fixed: UpdatePasswordForm.jsx (props type definition)
    - ✅ Fixed: DeleteUserForm.jsx (props type definition)
    - ✅ Fixed: Edit.jsx (props type definition)

- [x] **Add JSDoc type annotations to Auth pages**
    - ✅ Fixed: ConfirmPassword.jsx (FormEvent type for submit handler)
    - ✅ Fixed: ForgotPassword.jsx (props type definition, FormEvent type)
    - ✅ Fixed: Login.jsx (props type definition, FormEvent type)
    - ✅ Fixed: Register.jsx (FormEvent type for submit handler)
    - ✅ Fixed: ResetPassword.jsx (props type definition, FormEvent type)

- [x] **Add JSDoc type annotations to UI components**
    - ✅ Fixed: popover.jsx (Content props type definition)
    - ✅ Fixed: switch.jsx (ComponentPropsWithoutRef type definition)
    - ✅ Fixed: toggle.jsx (ComponentPropsWithoutRef type definition)
    - ✅ Fixed: toggle-group.jsx (Item and Root props type definitions)
    - ✅ Fixed: tooltip.jsx (Content props type definition)
    - ✅ Fixed: ClientAutocomplete.jsx (props type definition, inputRef type, event handlers)

- [x] **Add JSDoc type annotations to hooks**
    - ✅ Fixed: useEstimateData.js (typed function parameters)
    - ✅ Fixed: useModalStates.js (dynamic modal access with @ts-expect-error)
    - ✅ Fixed: useSimilarEstimates.js (typed function parameters)

- [x] **Fix global.d.ts type structure**
    - ✅ Moved isImpersonating from page props level into auth object

- [x] **Add JSDoc type annotations to Components**
    - ✅ Fixed: TextInput.jsx (React 19 forwardRef pattern)
    - ✅ Fixed: InputLabel.jsx (ComponentPropsWithoutRef pattern)
    - ✅ Fixed: DangerButton.jsx
    - ✅ Fixed: PrimaryButton.jsx
    - ✅ Fixed: SecondaryButton.jsx
    - ✅ Fixed: ApplicationLogo.jsx
    - ✅ Fixed: InputError.jsx
    - ✅ Fixed: Modal.jsx
    - ✅ Fixed: Dropdown.jsx (with proper React imports)
    - ✅ Fixed: NavLink.jsx (ComponentPropsWithoutRef pattern)
    - ✅ Fixed: ResponsiveNavLink.jsx (ComponentPropsWithoutRef pattern)

- [x] **Add JSDoc type annotations to UI components**
    - ✅ Fixed: dialog.jsx (Dialog components with ReactNode support)
    - ✅ Fixed: dialog.jsx (DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription)
    - ✅ Fixed: button.jsx (with forwardRef render function type)
    - ✅ Fixed: input.jsx (with forwardRef render function type)
    - ✅ Fixed: checkbox.jsx (with forwardRef render function type)
    - ✅ Fixed: label.jsx (with forwardRef render function type)

- [x] **Add JSDoc type annotations to Modal components**
    - ✅ Fixed: AlertModal.jsx (with proper Dialog component types)
    - ✅ Fixed: ConfirmModal.jsx (with proper Dialog component types)

- [x] **Add JSDoc type annotations to hooks**
    - ✅ Fixed: useLocalStorage.js (with generic template types)
    - ✅ Fixed: useConfirmModal.js (with proper return type definition)

- [x] **Add JSDoc type annotations to Admin pages**
    - ✅ Fixed: MailTest/Index.jsx (component props JSDoc, FormEvent for submit handler)
    - ✅ Fixed: ProjectTypes/Index.jsx (component props JSDoc, callback types, editingType state)
    - ✅ Partial: Users/Index.jsx (User typedef and null checks added, subcomponents still need JSDoc)

- [x] **Add JSDoc type annotations to Auth pages**
    - ✅ Fixed: resources/js/Pages/Welcome.jsx (component props JSDoc, null checks for auth.user)

- [x] **Add JSDoc type annotations to Layouts**
    - ✅ Fixed: resources/js/Layouts/GuestLayout.jsx (component props JSDoc)
    - ✅ Fixed: resources/js/Layouts/AuthenticatedLayout.jsx (component props JSDoc, null checks for auth.user properties)
