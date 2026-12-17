# Palette 🎨 - UX & Accessibility Journal

## HARD ABORT — home first-screen hover cap (owner lock 2026-10-12)

- The home first screen has exactly three hover effects: the logo wobble, the Get in touch press, and the proof-card slide. That cap is full.
- Never add, flag, or "polish" another hover, focus, or motion effect on the home first screen (`src/pages/index.astro`, `Nav.astro`, hero, CTA, proof cards). This includes social-icon bounce, link color transitions, glow, shimmer, tilt, and scale.
- If your idea adds a hover effect there, stop and open no PR.

## HARD ABORT — PortfolioPreview (owner lock 2026-10-12)

- `src/components/PortfolioPreview.astro`, its two feature flags, and its tests are scheduled for deletion by an owner spec. Never polish, flag, test, zoom, or extend it. Stop and open no PR.

## GUARD — worker-configuration.d.ts (Lead UX lock 2026-10-12)

- Never commit a regenerated `worker-configuration.d.ts` unless the task is a deliberate types bump. Revert it (`git checkout -- worker-configuration.d.ts`) before opening a PR.

## GUARD — orphaned components (Lead UX lock 2026-10-11)

Read this before proposing any visual or motion change to a component.

- First check that a routed page renders it: `rg -n "<ComponentName\b" src/pages src/layouts src/components` (the `\b` catches `<X />` and `<X prop>`). A hit in `src/components` only counts if that parent component is itself rendered by a routed page; follow the chain up to `src/pages`.
- If no live page renders the component, do not propose the change. Stop and exit the cycle without opening a PR.
- `src/components/PortfolioPreview.astro` is orphaned: no live page renders it, and `src/__tests__/identity.test.ts` forbids it on `/work/`. Do not polish it.

Wasted runs on orphaned components: #1683, #1125, #1339, #1351, #1363.

---

## 2026-10-13 - Forced-Colors Container and Chip Border Fallbacks

**Learning:** Translucent CSS variable borders (`border: 1px solid var(--gray-800)`) on card containers (`.this-week`, `.last-30` in `whats-new.astro` and `.proof-card` in `work.astro`) and chip badges (`.ds-proof :global(li)` in `work/[...slug].astro`) can lose visual definition in Windows High Contrast / Forced Colors mode when OS themes strip background gradients and custom translucent overlays. Declaring `border-color: CanvasText;` within `@media (forced-colors: active)` preserves crisp container and badge boundaries.

**Action:** Added `@media (forced-colors: active) { border-color: CanvasText; }` fallbacks to `.this-week` / `.last-30` in `src/pages/whats-new.astro`, `.proof-card` in `src/pages/work.astro`, and `.ds-proof :global(li)` in `src/pages/work/[...slug].astro`.

## 2026-10-12 - Skip-Link Target & Forced-Colors Borders for Manifesto Page

**Learning:** Standalone or experimental page layouts must include `id="main-content"` on their primary `<main>` element to ensure the global "Skip to content" keyboard navigation link (`href="#main-content"`) works consistently site-wide. Furthermore, card containers using custom CSS variable borders require explicit `border-color: CanvasText;` fallbacks within `@media (forced-colors: active)` to preserve structural container boundaries in Windows High Contrast mode.

**Action:** Added `id="main-content"` to `<main>` and `@media (forced-colors: active)` border-color fallback for `.card` elements in `src/pages/experimental/manifesto.astro`.

## 2026-10-11 - Forced-Colors TL;DR Border

**Learning:** Prose link focus and hover states are already handled globally by `a:not([class])` in `src/styles/global.css`, so page-scoped link rules should not be added because Astro's scoped rules override global `@media (prefers-reduced-motion: reduce)` transitions. The change in this PR is adding `@media (forced-colors: active) { .tldr-box { border-color: CanvasText; } }` to preserve container border visibility in Windows High Contrast / Forced Colors mode.

**Action:** Added `@media (forced-colors: active)` border-color fallback for `.tldr-box` in `src/styles/global.css`.

## 2026-05-27 - Navigation Link Touch Target Ergonomics

**Learning:** Main menu text links (`.link`) and header social icons (`.social`) in `Nav.astro` can fail WCAG 2.1 AA 44x44px minimum touch target requirements when rendered on mobile devices. Standardizing `.link` with `display: inline-flex; align-items: center; min-height: 44px;` and `.social` with `min-width: 44px; min-height: 44px; display: flex; align-items: center; justify-content: center;` prevents mis-taps on touch devices while preserving desktop layout alignment.

**Action:** Added `display: inline-flex; align-items: center; min-height: 44px;` to `.link` and `min-width: 44px; min-height: 44px; align-items: center; justify-content: center;` to `.social` in `src/components/Nav.astro`.

## 2026-05-27 - Forced-Colors Mode Structural Borders for ContactCTA

**Learning:** Translucent glassmorphism borders declared with `hsla(...)` colors inside structural callout sections (such as `aside` in `ContactCTA.astro`) disappear entirely when rendered under Windows High Contrast / Forced Colors mode, leaving section boundaries invisible. Declaring `border-color: CanvasText;` within `@media (forced-colors: active)` ensures structural borders remain crisp and defined in high contrast viewports.

**Action:** Added `@media (forced-colors: active)` border-color fallback for `aside` in `src/components/ContactCTA.astro`.

## 2026-05-27 - Action CTA Touch Target Ergonomics on Fallback Pages

**Learning:** Primary action triggers and call-to-action buttons nested in container wrappers (such as `.cta-container` in `NotFoundContent.astro`) require explicit WCAG 2.1 AA 44x44px touch target bounds (`min-height: 44px; min-width: 44px;`) across touch viewports to prevent mis-taps when placed adjacent to secondary action hints or links.

**Action:** Enforced `min-height: 44px; min-width: 44px;` for `:global(a)` inside `.cta-container` in `src/components/NotFoundContent.astro`.


## 2026-05-26 - Page Link Touch Target Ergonomics

**Learning:** Section list links (such as `.earlier a` in `work.astro`) and standalone page action links (such as `.history-link` in `whats-new.astro` and `.hire-cta a`) often render as compact inline links on mobile viewports, failing WCAG 2.1 AA 44x44px minimum touch target requirements and risking mis-taps. Setting `display: inline-flex; align-items: center; min-height: 44px;` expands the interactive tap area without disrupting surrounding line rhythm.

**Action:** Added `display: inline-flex; align-items: center; min-height: 44px;` to `:global(.history-link)` in `whats-new.astro` and `.earlier a` / `.hire-cta a` in `work.astro`.

## 2026-05-25 - Theme Toggle Touch Target Ergonomics & Focus Containment

**Learning:** Compact pill controls located within constrained header/navigation layouts (such as `ThemeToggle.astro` in `Nav.astro`) require explicit minimum dimensions (`min-width: 44px; min-height: 44px; align-items: center; justify-content: center;`) to satisfy WCAG 2.1 AA touch target standards on mobile viewports. Furthermore, switching from positive `outline-offset: 2px` to negative inset focus containment (`outline-offset: -2px`) prevents the focus ring from overflowing outer header borders or clipping against adjacent layout elements during keyboard navigation.

**Action:** Enforced `min-width: 44px; min-height: 44px; display: flex; align-items: center; justify-content: center;` and `outline-offset: -2px` for `button:focus-visible` in `src/components/ThemeToggle.astro`.

## 2026-05-24 - Focus-Visible Standardization & Mobile Touch Target Ergonomics

**Learning:** Replacing raw `:focus` pseudo-classes with `:focus-visible` across footer version links (`.version-link`) and accessibility skip links (`.sr-only.focus-visible`) prevents sticky, persistent focus rings during mouse click interactions while preserving essential keyboard focus indicators. Furthermore, declaring explicit `min-height: 44px; display: inline-flex; align-items: center;` on interactive colophon triggers (`.visit-trigger`) ensures mobile touch targets comply with WCAG 2.1 AA requirements on touch viewports without causing layout shift.

**Action:** Updated `.version-link` in `Footer.astro` and `.sr-only.focus-visible` in `BaseLayout.astro` to use `:focus-visible`. Added `min-height: 44px; display: inline-flex; align-items: center;` to `.visit-trigger` in `Footer.astro`.

## 2026-05-23 - Compact Overlay Control Focus Containment & Touch Target Standard

**Learning:** Compact overlay controls inside constrained components (such as `.chat-clear`, `.chat-close`, and suggestion chips in `Chat.astro`) require tight focus ring containment (`outline-offset: 2px`) to prevent focus outlines from overflowing overlay bounds or clipping against scroll container edges. Furthermore, ensuring all action controls maintain WCAG touch target dimensions (`min-height: 44px; min-width: 44px`) with `display: inline-flex; align-items: center; justify-content: center;` and gated tactile feedback (`transform: scale(0.96)`) under `@media (prefers-reduced-motion: no-preference)` delivers an accessible, highly responsive experience across touch and keyboard interactions.

**Action:** Updated `.chat-clear`, `.chat-close`, `.chat-suggestion`, and explore card links in `src/components/Chat.astro` to enforce 44x44px minimum touch targets and contained `outline-offset: 2px` focus outlines with tactile `:active` scaling.

## 2026-05-22 - Forced-Colors Mode High Contrast Progress Bars & Proof Card Affordances

**Learning:** When using custom progress bars or metric fill elements (such as `.kr-bar` and `.kr-bar-fill` in `okr.astro`), translucent or gradient backgrounds disappear or become invisible in Windows High Contrast Mode / forced-colors active mode. Adding explicit system color fallbacks (`border: 1px solid CanvasText;` and `background-color: Highlight;`) inside `@media (forced-colors: active)` ensures data visualization components remain fully readable. Additionally, standardizing interactive card affordances (such as `.proof-affordance`) with WCAG touch target dimensions (`min-height: 44px; min-width: 44px;`) and clear hover/focus-visible color feedback (`color: var(--gray-0)`) ensures accessible touch and keyboard interactions.

**Action:** Added `@media (forced-colors: active)` support for `.kr-bar` and `.kr-bar-fill` in `src/pages/okr.astro`. Enhanced `.proof-card` in `src/pages/roadmap.astro` and `src/pages/index.astro` with hover and `:focus-visible` color transitions on `.proof-affordance`, and enforced minimum 44x44px touch targets.

## 2026-05-21 - Standardizing Focus-Visible Indicators & Card Radius Alignment

**Learning:** Scoped link selectors inside markdown content containers (such as `.content :global(a)`) and list sections (`.earlier a`) must use `:focus-visible` with site-standard outline indicators (`outline: 2px solid var(--accent-regular)`, `outline-offset: 4px`, `border-radius: 0.25rem`) rather than raw `:focus` text-decoration properties. Replacing raw `:focus` prevents sticky focus underlines on mouse clicks, while adding explicit `:focus-visible` outlines and rounded corner alignment ensures a high-visibility, visually clean experience for keyboard navigation.

**Action:** Added `:focus-visible` 2px accent outlines with 4px offset and 0.25rem border-radius for `.earlier a` in `work.astro`, `.proof-card` in `index.astro` and `roadmap.astro`, and scoped content links (`.content :global(a:focus-visible)`) in `biography.astro` and `work/[...slug].astro`.

## 2026-05-17 - Enhancing Content Selection and Standardizing Focus Spatiality

**Learning:** Using `user-select: none` on informational badges (like `Pill`) creates unnecessary friction for users trying to copy text for reference. Additionally, consistent `outline-offset: 4px` across all interactive elements (including theme toggles and cards) reinforces a predictable spatial model for keyboard users. Adding `target="_blank"` with `rel="noopener noreferrer"` to external informational links (like the Astro framework link in the footer) ensures a non-disruptive navigation experience that preserves the user's session.

**Action:** Standardized `outline-offset: 4px` for `ThemeToggle` and `.mention-card` focus states. Removed `user-select: none` and hover transitions from the `Pill` component to improve content accessibility and prevent deceptive interactivity. Enhanced the Astro framework link in the footer with secure, external-opening attributes.

## 2025-05-17 - Avoiding Deceptive Interactivity and Unifying Focus States

**Learning:** "Deceptive interactivity" (e.g., using `cursor: pointer` or "lift" effects on non-clickable elements like badges) creates a broken promise to the user, leading to frustration when clicking doesn't trigger an action. Additionally, links with custom classes often miss the global focus indicator styles, creating an inconsistent experience for keyboard users.

**Action:** Removed pointer cursors and interactive transformations from the `Pill` component to better reflect its status as a static badge. Unified focus states by explicitly adding `:focus-visible` outlines to navigational links with classes (`.back-link`, `.version-link`), ensuring a consistent 2px accent outline with 4px offset across the site.

## 2025-05-15 - Improving Keyboard Accessibility with Enhanced Focus States

**Learning:** When implementing a glassmorphic design with subtle backgrounds and lift effects (like `translateY`), standard focus outlines can feel disconnected or get lost in the translucency. Using `:focus-visible` specifically allows for high-visibility outlines that only appear for keyboard users, avoiding visual noise for mouse users. Combining the focus state with the same "lift" effect used on hover provides a consistent spatial mental model for the interface.

**Action:** Consistently use `:focus-visible` with `outline: 2px solid var(--accent-regular)` and `outline-offset: 4px` on interactive cards and buttons. For components that lift on hover (e.g., `PortfolioPreview` cards), apply the same transformation to the focus state to ensure keyboard users experience the same interactive polish as mouse users.

## 2025-05-16 - Glassmorphic Accessibility and Inset Focus Rings

**Learning:** Accessibility elements like "Skip to Content" links should share the design language of the site. A glassmorphic focus state (translucent background, backdrop-filter, and border) ensures these elements feel like a core part of the UI rather than an afterthought. For rounded interactive elements in tight layouts (like mobile menu buttons), an inset focus ring (`outline-offset: -0.5rem`) prevents the outline from being clipped or clashing with nearby elements while remaining highly visible.

**Action:** Implement glassmorphism for critical accessibility overlays and use negative `outline-offset` for pill-shaped buttons in header/footer contexts to maintain a clean, professional aesthetic without sacrificing keyboard discoverability.

## 2024-05-20 - Elevating Hero Title with AI-Inspired Gradient

**Learning:** A "modern AI look" often involves dynamic gradients and subtle animations that catch the eye without sacrificing legibility. By using a `variant` prop in the `Hero` component, we can isolate this high-impact styling to primary landing pages while maintaining the minimalist Northern Lights aesthetic for informational pages. Using theme variables (`--accent-regular`, `--accent-dark`, `--accent-light`) ensures the gradient scales across light and dark modes with optimal contrast.

**Action:** Introduced a `variant` prop to `Hero.astro` and implemented a dynamic `primary` title style featuring a shimmer-animated gradient (`135deg`, `var(--accent-regular)` to `var(--accent-dark)`). Updated `src/pages/index.astro` to use the `primary` variant for the main landing title.

## 2024-05-24 - Accessible Chat Overlay & Glassmorphic Polish

**Learning:** Interactive overlays (like chat windows) require robust focus management and state signaling via ARIA. Using `aria-expanded` and `aria-controls` explicitly links the trigger to the content for screen readers. Implementing a global `Escape` key listener and returning focus to the trigger element upon closing are critical patterns for maintaining navigational context in complex interfaces.

**Action:** Refactored `Chat.astro` to include semantic ARIA attributes and assigned `id="chat-window"` for accessibility compliance. Implemented a `setChatExpanded` helper to synchronize DOM state, manage focus transitions, and handle the `Escape` key shortcut. Enhanced the visual aesthetic with refined glassmorphism (increased blur/saturation) and a high-visibility `:focus-visible` state with a 4px offset.

## 2026-05-18 - Standardizing Focus Spatiality & Tactile Navigation

**Learning:** Standardizing interactive affordances across disparate components (Nav, Footer, Cards) creates a cohesive professional feel. A consistent `outline-offset: 4px` for focus states provides clear spatial feedback for keyboard users, while tactile `:active` transforms (`scale(0.97)`) offer physical responsiveness for touch and mouse users. Accessibility must be inclusive: `scroll-behavior: smooth` should always be gated by `prefers-reduced-motion` to prevent discomfort, and "Skip to Content" infrastructure requires site-wide `id="main-content"` consistency.

**Action:** Standardized `outline-offset: 4px` and tactile scaling across `Nav.astro`, `Footer.astro`, and global link styles. Refined `global.css` to gate smooth scrolling behind `prefers-reduced-motion: no-preference`. Ensured site-wide "Skip to Content" functionality by adding `id="main-content"` to all primary page layouts and components.

## 2026-05-20 - Container Focus-Within Feedback for Card-Nested Links

**Learning:** When interactive links (such as Wikipedia reference links) are nested inside card or section containers (e.g., `Skills.astro`), keyboard users tabbing through those links should receive container-level spatial feedback. Applying `:focus-within` styles alongside `:hover` ensures the outer container elevates (`translateY(-4px)`) and displays accent border highlights, aligning the keyboard experience with the mouse hover state.

**Action:** Added `.box:focus-within` styling to `Skills.astro` alongside `.box:hover`, and ensured `@media (prefers-reduced-motion: reduce)` safely disables `transform` during focus-within interactions.

## 2026-05-19 - Optimizing LCP for Portfolio Galleries and Hero Assets

**Learning:** To optimize Largest Contentful Paint (LCP) in Astro projects, primary visual assets (like hero images) and the first items in repeated galleries should be prioritised by the browser. Applying `loading="eager"` and `fetchpriority="high"` to these elements prevents the browser from delaying their loading, ensuring a faster perceived performance for users.

**Action:** Enhanced the `PortfolioPreview` component to support dynamic `loading` and `fetchpriority` props. Updated `index.astro` and `work.astro` to prioritise the first project in their respective galleries. Explicitly added `loading="eager"` to the primary portrait image on the home page.
