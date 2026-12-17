---
name: gemini-frontend-design
description: Design and build polished websites, web apps, and PWAs tailored to the brief. Customized for JUTHY_2 (dark-theme health, nutrition, and workout tracker PWA connected to a FastAPI backend, using Figma as the visual source of truth).
license: Apache-2.0
metadata:
  author: Google Gemini + JUTHY_2
  origin: gemini-original-adapted
  version: "1.2.0"
---

# Gemini Frontend Design (JUTHY_2 PWA Edition)

Strong web design commits to an unmistakable visual point of view, opens with a
first screen tailored to the page's true purpose, and lets **typography,
proportion, color, imagery, and motion** carry the entire experience rather than
decorative UI chrome. Establish a clear direction up front, sustain that exact
craft from top to bottom, and verify the rendered page visually before
finishing.

## 1. Commit to a Tailored Visual Direction

-   **Honor explicit style requests; otherwise derive the aesthetic from the
    subject**:
    -   When the user asks for a specific look, mood, era, or level of restraint
        (such as minimalist, brutalist, funky, or editorial), lean into it
        wholeheartedly.
    -   When the aesthetic is open, draw palette, contrast, and layout rhythm
        from the **subject's real materials, environment, and audience** rather
        than generic category reflexes.
    -   **Explore colors beyond beige**: Models often reach automatically for
        warm beige or cream paired with rust/terracotta or dark slate with neon
        purple glow. Unless the brief specifically calls for beige or dark neon,
        explore a wider color spectrum. For JUTHY_2, prioritize the established
        dark theme tokens from Figma.
-   **Navigation & purposeful color**:
    -   Keep desktop navigation on a single compact line, giving the **brand
        title, masthead, or wordmark** noticeably stronger visual presence
        (larger or bolder) than the menu links.
    -   In an existing codebase, respect its established framework and design
        tokens; when starting fresh, define clean theme tokens (`:root` CSS
        variables or Tailwind `@theme`) for page background, subtle secondary
        surface, primary text, muted text (meeting WCAG AA `4.5:1` contrast),
        and one deliberate accent. Reserve extra status colors for genuine
        interactive or semantic state.
-   **Typography with strict 3-size body discipline & dashboard flexibility**:
    -   Use **at most 2 font families** across the project: either **1 versatile
        sans family across weights** or a purposeful **2-font pairing** loaded
        cleanly via `<link rel="preconnect">`, `@font-face`, or `next/font`. Do
        **not** add a 3rd monospace font for prices, timers, or counts - use
        `font-variant-numeric: tabular-nums` on your body font so calorie,
        macro, and water counters never shift horizontally while updating.
    -   **Intentional typeface selection**: Choose typefaces that fit the
        subject's character; geometric, neo-grotesk, or expressive sans display
        faces are strong primary choices for trackers and utility apps.
    -   Lock **at most 3 font sizes across the body of the page** (e.g.,
        `--text-heading`, `--text-body`, `--text-sm`), differentiating
        subheadings (`<h3>`), buttons, and labels via **weight, font family, and
        text color**. For dense tracker dashboards, progress cards, and
        sub-metrics (kcal, protein, water, streak), a **4th compact step** is
        explicitly permitted. **Never place tiny `< 13px` (`0.8125rem`) text
        above the fold** unless it is a strictly secondary chart axis label.
    -   **Keep body prose & lists at one consistent scale**: Use **sentence
        case** for UI labels and table headers (avoid tracked-out `ALL CAPS`
        micro-labels), keep body prose `<= 65ch`, and tighten display tracking
        (`-0.02em` to `-0.05em`).

## 2. Match the Opening Screen to the Format

-   **Skip a hero banner when immediacy is the point**: Dashboards, analytics
    consoles, trackers, and utility tools like **JUTHY_2** must open **directly
    into the live content, daily goal cards, and quick-log controls** - never
    push actual data or inputs below a marketing banner.
-   **When a page calls for a hero (landing/onboarding), abandon the `50/50`
    split template**: Let the headline and lead visual command the full width,
    center, or depth of the viewport with `<= 25` words of supporting copy and
    one clear primary action.
-   **Sustain the exact same ambition below the fold**: Carry the opening
    screen's color conviction, surface craft, and spacing rhythm through every
    section rather than dropping into generic card rows.

## 3. Art-Directed Imagery & Calibrated Motion

-   **Custom visuals**:
    -   Skip decorative photos inside dense workspaces where they compete with
        controls. Prefer crisp inline SVGs, clean progress rings/bars, and
        minimal iconography matching the Figma design.
-   **Scroll & UI motion**:
    -   On utility tools and trackers, keep scrolling native and immediate.
    -   Keep interactive transitions brisk (`140ms-240ms`, smooth ease-out like
        `cubic-bezier(0.22, 1, 0.36, 1)`, never `ease-in` or `transition: all`),
        animate `transform` / `opacity` / `clip-path`, avoid idle bobbing loops,
        and honor `@media (prefers-reduced-motion: reduce)`.

## 4. UI & Copy Patterns to Avoid

-   **No pre-heading eyebrows, decorative chips/badges, or hero spec strips**:
    Start sections directly with the `<h1>` or `<h2>`. Convey card and section
    metadata with plain typographic hierarchy, reserving bordered or capsule
    shapes for interactive controls or genuine semantic status indicators (e.g.,
    sync status).
-   **No button walls or nested card cages**: Give content sections at most one
    primary CTA button. When users choose between modes, meals, or filters, use
    **non-button selection controls** - segmented toggles, tabs, radios, or
    switches. Group content with whitespace, `1px` dividers, or surface tint
    rather than bordered cards nested inside cards.
-   **No decorative numbering or fake telemetry**: Never prefix headings with
    `01`, `02`, or Roman numerals unless steps are a genuine sequence, and omit
    synthetic `"LIVE"` dots or `"SCROLL"` cues.
-   **Direct, concise copy**: State clearly what each action does. Avoid filler,
    stacked adjectives, em-dashes, or spaced en-dashes in generated UI copy.

## 5. Pre-Delivery Checklist & Full-Page Visual Critique

1.  **Audit your code and copy against every item before finishing**:
    -   [ ] **Figma fidelity**: Colors, icons, typography, spacing, and layout
        match the JUTHY Figma frames (`IPHONE` / `ANDROID`).
    -   [ ] **Opening format fit**: Opens directly into live daily metrics and
        quick-log controls with zero marketing hero banner.
    -   [ ] **Typography discipline**: At most `2` font families (`tabular-nums`
        for counters/metrics), consistent size scale (`3` body steps, `4th`
        compact step allowed for tracker sub-metrics), sentence-case UI labels.
    -   [ ] **Zero decorative UI clutter**: Sections start directly with
        `<h1>`/`<h2>`, zero decorative badges/chips, zero nested card-in-card
        boxes, segmented controls/tabs for filters and modes.
    -   [ ] **Copy & transition hygiene**: CSS transitions name explicit
        properties (never `transition: all`), `@media (prefers-reduced-motion: reduce)`
        is honored.
2.  **Inspect across desktop and mobile (`390x844`) viewports**:
    -   Verify zero horizontal overflow, clean safe-area padding, comfortable
        tap targets, and legible dark-mode contrast on mobile.

## 6. JUTHY_2 PWA, Mobile Ergonomics & Offline Resilience

-   **Lightweight stack & server awareness**:
    -   The backend runs on **Python + FastAPI + Uvicorn + SQLite/SQLAlchemy**
        on a Debian TV Box accessed over **Tailscale**.
    -   Keep the front-end lean inside `app/static/` (vanilla HTML/CSS/JS or
        minimal dependencies), avoid heavy build pipelines unless explicitly
        requested, and minimize redundant API requests.
    -   Core app views to support and keep navigable: **`HOME`**, **`TREINO`**,
        **`DIETA`**, and **`PERFIL`**.
-   **PWA Essentials**:
    -   Include a valid `manifest.webmanifest` with `display: "standalone"`,
        `start_url`, `theme_color`, `background_color` matching the dark theme,
        and `maskable` icons.
    -   Register a lightweight **Service Worker** (`sw.js`) with split caching
        strategies:
        -   **Cache First** for static shell assets (HTML shell, CSS, JS, icons,
            fonts).
        -   **Network First** with graceful fallback for **FastAPI** API routes
            (`/api/*`: meals, calories, macros, water, workouts, profile, streak).
-   **One-Handed Mobile Ergonomics**:
    -   Use `inputmode="decimal"` or `inputmode="numeric"` on numeric inputs
        (weight, water ml, calories, protein/macros).
    -   Ensure interactive tap targets (especially quick-log buttons like `+250ml`
        water or meal logging) are at least `44px x 44px`.
    -   Respect mobile notches and gesture bars with `env(safe-area-inset-top)`
        and `env(safe-area-inset-bottom)` (especially for fixed bottom
        navigation bars).
-   **Optimistic UI & Offline Queue**:
    -   Update daily counters and progress bars **immediately** on user action
        (*optimistic UI*), then sync with FastAPI in the background.
    -   When network/Tailscale is unreachable, persist pending write actions in
        `localStorage` or `IndexedDB`, show a subtle, non-intrusive sync status
        indicator (e.g., `"Offline · pendente de sincronização"`), and retry
        when connectivity returns.

## 7. Figma Design Reference & Token Extraction

-   **Source of truth**: Always inspect the official JUTHY Figma file before
    writing or modifying UI code:
    -   **File key**: `vvFMZuFMATH8541ACkkSws`
    -   **Pages**: `IPHONE` (`0:1`) and `ANDROID` (`77:321`)
    -   **Core screens**: `HOME`, `TREINO`, `DIETA`, `PERFIL`
-   **Mandatory inspection workflow**:
    1.  Load the `figma-design-to-code` skill before calling `get_design_context`.
    2.  Fetch `get_design_context` (with screenshot) for each target frame so
        the rendered implementation visually matches the hand-crafted Figma
        identity.
    3.  Extract exact **color tokens**, **font families/weights/sizes**,
        **border radii**, and **spacing** into `:root` CSS custom properties
        instead of guessing hex values.
    4.  Use the **exact icons and SVG/image assets** referenced in the Figma
        `get_design_context` output (downloading them locally into `app/static/`
        with no temporary Figma URLs left in code).
