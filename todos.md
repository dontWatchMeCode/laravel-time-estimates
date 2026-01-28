# Feature Roadmap - Laravel Time Estimates

## Pending

### Type Safety Fixes

- [ ] **Fix type errors in Admin pages**
    - File: `resources/js/Pages/Admin/MailTest/Index.jsx`
    - File: `resources/js/Pages/Admin/ProjectTypes/Index.jsx`
    - File: `resources/js/Pages/Admin/Users/Index.jsx`

- [ ] **Fix type errors in Estimates pages**
    - File: `resources/js/Pages/Estimates/Show.jsx`
    - File: `resources/js/Pages/Welcome.jsx`

- [ ] **Fix type errors in UI components**
    - File: `resources/js/components/estimates/RowItem.jsx`

- [ ] **Fix type errors in AuthenticatedLayout**
    - File: `resources/js/Layouts/AuthenticatedLayout.jsx`
    - Add null checks for user properties

- [ ] **Fix type errors in GuestLayout**
    - File: `resources/js/Layouts/GuestLayout.jsx`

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
    - ✅ Fixed: useConfirmModal.js (with proper type definitions)
