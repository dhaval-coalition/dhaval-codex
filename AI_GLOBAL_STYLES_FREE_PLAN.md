# AI Global Styles Tool (Free Plan) – Step-by-Step Guide

## 1) Objective
Build an internal AI-assisted workflow that can:
- Read/interpret Figma design tokens and style decisions.
- Generate project-level global styles automatically.
- Apply those styles to BigCommerce themes (`config.json` first, theme files second).
- Keep results consistent across colors, spacing, typography, forms, buttons, tables, and container widths.

---

## 2) Practical Suggestion (Best with Free Tools)
Your fastest free approach is to create a **Token-to-Theme Pipeline**:

1. **Extract design tokens from Figma** (colors, typography, spacing, radius, etc.).
2. **Normalize tokens** into a standard JSON format.
3. **Use an AI prompt template** to map tokens to BigCommerce global style schema.
4. **Generate patch files** for:
   - `config.json` (main global styles)
   - Theme CSS/SCSS templates (buttons/forms/tables/edge cases)
5. **Validate output** using a checklist and preview theme locally/staging.

This reduces manual styling work to review + approve.

---


## 2.1) Small Color Code Starter (Recommended)
If you want very small and safe starting values, use this token set first and let AI map these into `config.json`:

```json
{
  "color": {
    "primary": { "500": "#2563EB", "600": "#1D4ED8" },
    "secondary": { "500": "#7C3AED", "600": "#6D28D9" },
    "neutral": {
      "0": "#FFFFFF",
      "50": "#F9FAFB",
      "100": "#F3F4F6",
      "700": "#374151",
      "900": "#111827"
    },
    "semantic": {
      "success": "#16A34A",
      "warning": "#D97706",
      "error": "#DC2626",
      "info": "#0284C7"
    }
  }
}
```

Quick usage rules:
- Use `primary.500` for main CTA background and `primary.600` for hover.
- Use `secondary.500` for secondary actions and accents.
- Use `neutral.900` for primary text, `neutral.700` for secondary text, and `neutral.0` for white backgrounds.
- Always run contrast checks for button text and body text before publish.

---


## 2.2) Testing Color Palette (Temporary)
For QA/testing only (to quickly spot style application), you can use high-contrast temporary values:

```json
{
  "color": {
    "primary": { "500": "#FF0055", "600": "#CC0044" },
    "secondary": { "500": "#00B3FF", "600": "#008FCC" },
    "semantic": {
      "success": "#00C853",
      "warning": "#FFAB00",
      "error": "#D50000",
      "info": "#0091EA"
    }
  }
}
```

Testing notes:
- Use this only in staging/dev to verify every component is picking up global tokens.
- Replace with brand-approved colors before release.
- Keep token names the same so swapping palettes is one-file change.

---


## 2.3) Apply It to Real Code (Now Implemented)
These files are now wired so you can apply tokens directly to theme code:
- `tokens/testing-palette.json` (input token file)
- `scripts/normalize-tokens.js` → creates `tokens/generated/tokens.normalized.json`
- `scripts/generate-bc-styles.js` → creates:
  - `assets/scss/settings/global/_ai-generated-tokens.scss`
  - `tokens/generated/config.settings.patch.json`
- `scripts/validate-styles.js` → validates generated output
- `scripts/apply-config-patch.js` → applies generated settings patch to real `config.json`

Run:
```bash
npm run tokens:normalize
npm run styles:generate
npm run styles:validate
npm run styles:apply
```

The generated SCSS file is imported by `assets/scss/settings/global/_global.scss`, so styles are applied in the real theme build.

---


## 2.4) Import from Figma API (Direct)
You can now pull local Figma variables into this repo using:

```bash
export FIGMA_TOKEN=your_figma_pat
export FIGMA_FILE_KEY=your_file_key
npm run tokens:import:figma -- tokens/testing-palette.json
```

This runs `scripts/import-figma-tokens.js` and writes a token file compatible with the existing pipeline.
After import, run:

```bash
npm run tokens:normalize
npm run styles:generate
npm run styles:validate
npm run styles:apply
```

Expected Figma variable naming for best mapping:
- `color/primary/500`
- `color/secondary/500`
- `color/neutral/900`
- `color/semantic/success`

---

## 3) Free Tool Stack

### Required (Free)
1. **Figma (free plan)**
   - Source of truth for design.
2. **GitHub repository**
   - Version control for generated style updates.
3. **Node.js scripts (local)**
   - Token conversion and validation.
4. **Codex / ChatGPT free usage tier (as available)**
   - Prompt-driven mapping + generation.
5. **JSON/YAML validator + diff tools**
   - Ensure generated config is valid.

### Optional Free Helpers
1. **Style Dictionary (open-source)**
   - Turn design tokens into consumable outputs.
2. **Tokens Studio plugin (free tier if available)**
   - Structured token export from Figma.
3. **BigCommerce stencil CLI tools**
   - Local preview/testing.

> Note: free plans usually have API rate limits and lower monthly usage caps.

---

## 4) BigCommerce-Focused Architecture

### Layer A: Design Token Source
- Colors: primary, secondary, neutrals, semantic (success/warning/error).
- Typography: heading scale, body styles, font families.
- Spacing/sizing: container max-width, section spacing, paddings.
- Component tokens: buttons, forms, tables, border radius, shadows.

### Layer B: Token Normalizer
Create one normalized file, for example:
- `tokens.normalized.json`

Structure:
- `color`
- `typography`
- `spacing`
- `radius`
- `shadow`
- `components` (button/form/table)
- `layout` (container widths, breakpoints)

### Layer C: AI Mapping Engine
Feed normalized tokens + rules into AI prompt templates that output:
1. `config.json` mapping proposal.
2. Supplementary CSS/SCSS overrides for theme files.
3. “Unknown/needs-human-decision” list.

### Layer D: Validator + QA Checklist
Automated checks:
- JSON valid?
- Required fields present?
- Contrast check for text/background pairs?
- Naming conventions consistent?

Human checks:
- Compare staging screenshot vs Figma.
- Verify key pages: home, PDP, cart, checkout-related styles where editable.

---

## 5) Step-by-Step Implementation Plan

## Step 1 — Define style contract (1 day)
Create a style contract document that defines exactly what “global styles” means for your team.
Include:
- Primary/secondary/semantic colors
- Typography scale
- Buttons (default/hover/disabled)
- Forms (inputs/select/labels/errors)
- Tables
- Container widths + breakpoints

Deliverable: `docs/style-contract.md`

## Step 2 — Export Figma tokens (1 day)
- Use Figma variables/styles and export manually or via plugin.
- Ensure naming consistency (example: `color.primary.500`, `font.heading.h1.size`).

Deliverable: `tokens.raw.json`

## Step 3 — Build normalizer script (1–2 days)
Write a script that transforms raw export into stable schema.
- Input: `tokens.raw.json`
- Output: `tokens.normalized.json`

Deliverable: repeatable script (`scripts/normalize-tokens.js`)

## Step 4 — Create AI prompt templates (1 day)
Prepare reusable prompts:
1. **Mapper Prompt**: tokens → `config.json` fields.
2. **Theme CSS Prompt**: tokens → button/form/table SCSS/CSS.
3. **Validator Prompt**: detect missing styles/inconsistencies.

Deliverable: prompt library (`prompts/*.md`)

## Step 5 — Generate first draft for BigCommerce (1 day)
- Run prompts with normalized tokens.
- Produce draft `config.json` patch and theme style patch.

Deliverable: draft PR with generated changes.

## Step 6 — Validate and review (1 day)
Automated:
- JSON lint
- Token completeness check
- Accessibility contrast checks (basic)

Manual:
- Compare 5 critical templates to Figma.
- Fix mismatches and tune prompt rules.

Deliverable: approved style baseline.

## Step 7 — Turn into repeatable workflow (1 day)
- Add `npm` scripts:
  - `tokens:normalize`
  - `styles:generate`
  - `styles:validate`
- Document runbook.

Deliverable: internal “one-command” style generation workflow.

---

## 6) Prompt Templates You Can Reuse (Free)

## Prompt A — BigCommerce Global Style Mapper
"You are a BigCommerce theme styling expert. Map the provided normalized design tokens into BigCommerce `config.json` global style settings. Output valid JSON only. If a token has no direct mapping, include it in `unmapped_tokens` with reason and recommended fallback. Keep naming stable and avoid inventing values."

## Prompt B — Theme File Style Generator
"Using these tokens, generate SCSS/CSS overrides for buttons, form controls, headings, tables, and container widths. Follow BEM conventions and avoid changing unrelated selectors. Return patch-style output grouped by component."

## Prompt C — QA Validator
"Compare these generated styles against token source. Identify mismatches in color, spacing, font-size, and border radius. Return a checklist of issues sorted by severity."

---

## 7) Suggested Folder Structure

```txt
/docs
  style-contract.md
  ai-prompts-notes.md
/prompts
  bc-config-mapper.md
  bc-theme-css-generator.md
  bc-style-validator.md
/scripts
  normalize-tokens.js
  generate-bc-styles.js
  validate-styles.js
/tokens
  tokens.raw.json
  tokens.normalized.json
```

---

## 8) Notes on Free Plan / Subscription Risk

You requested free-only. This is possible, with limits:
1. **Figma free plan**: limited collaboration/history; may restrict advanced plugin/API workflows.
2. **AI free tiers**: request caps and lower throughput.
3. **No-code automation tools** (Zapier/Make free tiers): often limited runs/month.

Recommendation:
- Start 100% local scripts + manual AI prompting.
- Upgrade only if you need high-frequency automation.

---

## 9) First 7-Day Rollout Suggestion

- Day 1: style contract + naming rules
- Day 2: token export + cleanup
- Day 3: build normalizer script
- Day 4: create prompt templates
- Day 5: generate `config.json` draft + theme patch
- Day 6: validate vs Figma and fix gaps
- Day 7: finalize workflow docs + team handoff

---

## 10) What to Track (for your Team Leader)

Keep a log file for every run:
- Prompt used
- Token file version
- Generated commit hash
- Issues found in QA
- Manual overrides applied

This creates accountability and helps improve prompt quality over time.
