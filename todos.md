# Feature Roadmap - Laravel Time Estimates

## Pending

### Type Safety Fixes

- [ ] **Fix type errors in Profile pages**
    - Files: `resources/js/Pages/Profile/Partials/UpdateProfileInformationForm.jsx`
    - Files: `resources/js/Pages/Profile/Partials/UpdatePasswordForm.jsx`
    - Files: `resources/js/Pages/Profile/Partials/DeleteUserForm.jsx`
    - Files: `resources/js/Pages/Profile/Edit.jsx`

- [ ] **Fix type errors in Auth pages**
    - File: `resources/js/Pages/Auth/ConfirmPassword.jsx`
    - File: `resources/js/Pages/Auth/ForgotPassword.jsx`
    - File: `resources/js/Pages/Auth/Login.jsx`
    - File: `resources/js/Pages/Auth/Register.jsx`
    - File: `resources/js/Pages/Auth/ResetPassword.jsx`

- [ ] **Fix type errors in Admin pages**
    - File: `resources/js/Pages/Admin/MailTest/Index.jsx`
    - File: `resources/js/Pages/Admin/ProjectTypes/Index.jsx`
    - File: `resources/js/Pages/Admin/Users/Index.jsx`

- [ ] **Fix type errors in Estimates pages**
    - File: `resources/js/Pages/Estimates/Show.jsx`
    - File: `resources/js/Pages/Welcome.jsx`

- [ ] **Fix type errors in UI components**
    - File: `resources/js/components/ui/toggle-group.jsx`
    - File: `resources/js/components/ui/toggle.jsx`
    - File: `resources/js/components/ui/tooltip.jsx`
    - File: `resources/js/components/ui/switch.jsx`
    - File: `resources/js/components/ClientAutocomplete.jsx`
    - File: `resources/js/components/estimates/RowItem.jsx`

- [ ] **Fix type errors in hooks**
    - File: `resources/js/hooks/useEstimateData.js`
    - File: `resources/js/hooks/useModalStates.js`
    - File: `resources/js/hooks/useSimilarEstimates.js`

- [ ] **Fix type errors in AuthenticatedLayout**
    - File: `resources/js/Layouts/AuthenticatedLayout.jsx`
    - Add null checks for user properties
    - Add isImpersonating to auth type in global.d.ts

- [ ] **Fix type errors in GuestLayout**
    - File: `resources/js/Layouts/GuestLayout.jsx`

## Completed

## Recent Type Safety Fixes (2025-01-28)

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

## Refinement Tasks

## Missing Tests
