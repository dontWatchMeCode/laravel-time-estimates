# React Development Standards

## 1. Architectural Philosophy: "The Rule of 3"

* **Decomposition:** If a component exceeds 150 lines or contains more than 3 distinct UI responsibilities (e.g., a Table, a Search Bar, and 5 Modals), it must be split into sub-components.
* **Logic Separation:** All non-UI logic (data fetching, complex calculations, state transformations) should live in **Custom Hooks**. The component should only handle "How it looks."
* **State Locality:** Keep state as close as possible to where it is used. Do not lift state to the parent if it's only used by a single child.

## 2. Specific Instructions for State Management

* **Avoid State Explosion:** Instead of multiple `useState(false)` for modals, use a single `activeModal` string/enum or a `useReducer` for complex form logic.
* **Derived State:** Never sync state with `useEffect` if it can be calculated during render. Use `useMemo` for expensive calculations based on props/state.
* **Controlled Components:** Preference for `useForm` (Inertia) or `react-hook-form` for inputs to keep validation and submission logic centralized.

## 3. Code Quality & Performance

* **Memoization:** Apply `useCallback` to functions passed as props to heavy children and `useMemo` for heavy data filtering.
* **Early Returns:** Use early returns in components for loading or error states to avoid deeply nested ternary operators in the JSX.
* **Clean JSX:** Logic like `.map()` or complex conditions should be kept concise. If a mapping function is complex, extract it into a helper function outside the component.

---

## The "LLM Prompt Fragment" (Copy/Paste this)

*You can include this in your custom instructions or at the start of a chat to set the standard:*

> **React Development Standards:**
>
> 1. **Component Structure:** Group imports (External, Internal, Hooks, UI Components, Icons). Use functional components and named exports.
> 2. **State Management:** Consolidate related boolean flags (e.g., modal states) into an object or a state machine. Extract complex logic into custom hooks (e.g., `useEstimateFilters.js`).
> 3. **Clean Code:**
>    * Use `useMemo` for derived data or filtering.
>    * Avoid `useEffect` for syncing state; prefer event handlers.
>    * Ensure all props are destituted in the function signature.
> 4. **UI/UX:** Use `cn()` utility for conditional Tailwind classes. Use `lucide-react` for icons.
> 5. **Refactoring Goal:** If I provide a "God Component," prioritize breaking it into smaller, atomic components and creating a clear folder structure (e.g., `/components/modals`, `/hooks`).
> 6. **Inertia.js Pattern:** Use `useForm` for data mutations and `router` for navigation. Maintain proper types or JSDoc for props.
