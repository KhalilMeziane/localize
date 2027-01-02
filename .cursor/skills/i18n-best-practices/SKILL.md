---
name: i18n-best-practices
description: >-
  Apply JSON and YAML locale-catalog best practices for nested keys, stable
  names, interpolation, placeholders, plurals, gender and select, links and
  markup, source-locale completeness, file layout, RTL, string extraction, and
  values that do not belong in translations. Use this skill whenever creating,
  editing, reviewing, translating, or restructuring i18n files, locale catalogs,
  translation JSON or YAML, i18next, next-intl, or vue-i18n resources, and
  whenever the user mentions i18n, l10n, localization, locale files, or missing
  translation keys, even if they do not name this skill.
---

# i18n best practices

A locale catalog is the message tree for one language. A locale file is the JSON or YAML file that stores that catalog. Use those two terms throughout.

This skill covers nested JSON and YAML locale catalogs used by i18next, next-intl, vue-i18n, and similar runtimes. Localize can edit those locale files. It is not a runtime.

Follow the rules below. Read [examples.md](examples.md) when you need Prefer / Avoid JSON for a specific rule, or when a locale catalog change is easier to copy from a sample.

## Workflow

Copy this checklist and complete it in order:

```
- [ ] Find the source locale catalog and the other locale files
- [ ] Check structure: nested objects, one locale per file, same key tree
- [ ] Check messages: full sentences, stable placeholders, plurals, select, links, RTL-safe copy
- [ ] Check completeness: empty until translated, no copied source text, no orphan keys
- [ ] Extract hardcoded UI, errors, alt text, and aria labels into the locale catalog
- [ ] Keep secrets, routes, CSS, dates, and arrays out of locale catalogs
- [ ] Report findings with the output template
- [ ] After edits, re-check key trees, placeholders, and empty values
```

## Nested catalogs

- Store messages as nested objects grouped by screen or feature (`auth.login.title`).
- Keep the same key tree in every locale catalog.
- Do not flatten the path into one identifier (`auth_login_title`).

## Key names

- Use stable semantic identifiers (`checkout.submit`), not English sentences.
- Namespace by feature or screen. Avoid `title1`, `button2`, and `blueButton`.
- Give different contexts different keys, even when English matches (`dialog.close` vs `ticket.close`).
- Use camelCase segments. Do not put spaces or punctuation in key names.
- Keep keys case-stable (`loginTitle` is not `logintitle`).
- Keep the language out of the key (`titleEn`, `welcome_fr`).
- Treat a rename as a migration across every locale file.

## Interpolation and placeholders

- Keep the full sentence in one message. Do not concatenate translated fragments or punctuation in code.
- Use the placeholder syntax the runtime expects (`{name}`, `{{name}}`, or `%{name}`). Use one style in the project.
- Translators may move a placeholder. They must not rename it (`{name}` stays `{name}`).
- Keep the same placeholder set in every locale catalog for that key.
- Prefer named placeholders over positional `{0}` when the runtime supports names.
- Pass a numeric `{count}` and let Intl or ICU format the phrase.

## Plurals, gender, and select

- Do not encode English plural rules in one string (`1 item / {n} items`, `item(s)`).
- Use the CLDR or ICU shape the runtime expects (`one` / `other`, plus `zero`, `few`, `many` when the language needs them).
- Keep `{count}` inside each plural form.
- Do not use `he/she`, `(s)`, or `his/her`. Use select or gender branches, or separate keys each language can phrase.

## Links, markup, and sentences

- Keep a sentence intact when it wraps a link, bold term, or product name.
- Let the target locale catalog move the link slot.
- If tags must live in the message, keep the same tag names in every locale catalog. Do not translate or break tags.
- Write link text that makes sense out of context. Avoid `Click here`.
- Keep untranslated product names and SKUs in placeholders (`{product}`, `{sku}`).

## Source locale and files

- Add new keys in the source locale catalog first, then copy the key tree to the other locale files.
- Leave a target value empty until it is translated. Do not paste the source sentence into another locale catalog.
- When source meaning changes, update the other locale catalogs too.
- Remove orphan keys from every locale catalog when a source key is deleted.
- Store one locale catalog per file. Use BCP-47 names (`en.json`, `fr-CA.json`, `locales/de/translation.json`).
- Do not nest `en` and `fr` as sibling objects in one file.
- Use separate locale catalogs when regional or script copy differs (`pt-BR` / `pt-PT`, `zh-Hans` / `zh-Hant`).
- If you split namespace files (`common.json`, `checkout.json`), use the same filenames in every language.

## RTL, length, and extraction

- Keep punctuation inside the message. Do not append `:` or `...` in code.
- Prefer `previous` / `next` over arrows or `left` / `right` when the UI mirrors.
- Translate the sentence around Latin product names and numbers.
- Keep padding, wrapping, and truncation in CSS. Do not store leading or trailing spaces, layout `\n`, or truncated messages.
- Expect translations to grow. Keep one product term per meaning.
- Extract every user-facing string: buttons, errors, empty states, emails, `alt`, `aria-label`, and document titles.

## What not to store

- Message lists as JSON arrays. Use nested objects with stable ids.
- Hand-formatted dates, numbers, currency, units, or relative time.
- Secrets, tokens, environment URLs, CSS class names, icon ids, route paths, and analytics event names.
- HTML when the runtime can compose markup around a plain string.
- Unreviewed machine translation as shippable copy.

## Examples

Prefer a nested key and a full sentence:

```json
{
  "checkout": { "submit": "Pay now" },
  "welcome": "Welcome, {name}."
}
```

Avoid a flat key and a split sentence:

```json
{
  "checkout_submit": "Pay now",
  "welcomePrefix": "Welcome,",
  "welcomeSuffix": "."
}
```

Prefer an empty target value until translation (`fr.json`):

```json
{
  "checkout": { "submit": "" }
}
```

Avoid pasting the source sentence into `fr.json`:

```json
{
  "checkout": { "submit": "Pay now" }
}
```

## Output

When reviewing or editing locale catalogs, use this template:

```markdown
## Sound
- What already follows the rules

## Issues
- `path/to/file.json` `dotted.key`: problem. Prefer: the fix

## Patch
The corrected snippet, when the change is small enough to paste
```

## After edits

1. Confirm every locale catalog has the same key tree.
2. Confirm placeholder names are unchanged.
3. Confirm target values are translated or empty.
4. Repeat the workflow checks on the edited files.
