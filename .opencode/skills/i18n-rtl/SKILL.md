---
name: i18n-rtl
description: Rules for any user-visible text or layout in Hampa. Covers Persian-first RTL, the three locales (fa default, en, de), next-intl message keys and ICU plurals, logical CSS utilities, direction icons, Persian digits, Europe/Berlin times, brand tone and the 375px smoke check. Use whenever you add or change UI, copy, emails, notifications or dates.
---

# i18n-rtl

Source: `07-i18n.md`, plus the brand and tone section of `01-product-scope.md`.

## Text

1. Every user-visible string goes in `src/i18n/messages/{en,fa,de}.json`. None in components, emails or push payloads.
2. **Write `en` first** as the key set, then `fa` and `de`. Use the same keys in all three. `pnpm check:i18n` fails on a missing key.
3. Keys are namespaced by feature, `area.thing`: `events.register`, `profile.level`. Reuse an existing key only when it means the same thing.
4. Counts use ICU plurals: `{count, plural, one {# member} other {# members}}`. Persian uses `one` / `other` too.
5. Tone: `fa` warm and informal, like the Telegram group. `de` uses "du". `en` is plain and friendly. Never hustle, shame or "no excuses". A broken streak is a quiet reset.
6. If you can't write good Persian or German, write your best version and list those keys under "Guessed" in the PR for a native speaker.
7. User-generated text (event titles, bios) is shown as typed. Never machine-translate it.

## Layout

1. **Logical utilities only**: `ms- me- ps- pe- start- end- text-start text-end`. ESLint fails on `ml- mr- pl- pr- left- right-`.
2. Icons that point somewhere (arrow, chevron, back) get `rtl:rotate-180`.
3. Colours, spacing and radius come from `src/styles/tokens.css` and the Tailwind theme. No raw hex. Only the Hampa logo and colours (`docs/engineering/14-brand.md`): the yellow logo only on green or dark, khaki never as text.
4. Radix and shadcn overlays (Sheet, Dropdown, Toast, Dialog): check their position in RTL, and pass `dir` where Radix supports it.
5. Failure states are calm: no red, punitive screens.
6. Fonts are chosen by `html[lang]` in CSS. Don't set fonts per component.

## Numbers and dates

- `fa` shows Persian digits through the Vazirmatn FD font (the characters stay Latin). Formatted numbers use `Intl.NumberFormat('fa-IR')`. Inputs accept Latin digits.
- Gregorian calendar in all locales: `Intl.DateTimeFormat('fa-IR', { calendar: 'gregory' })`.
- Times are always rendered in `Europe/Berlin`, whatever the device's zone. Show the zone once on the event page.
- Weeks start on Monday.
- Use `date-fns` / `date-fns-tz` / `Intl`. No Moment.js.

## Links

Use `Link`, `redirect` and `useRouter` from `src/i18n/navigation.ts`, never `next/link` directly, so the locale prefix (`/fa/…`) stays. Every URL has a prefix (`localePrefix: 'always'`).

## Done

- `pnpm check:i18n` passes.
- Each touched screen checked in `fa` **first**, then `en`, at 375 px, in light and dark.
- A layout that works only in English is not done.
