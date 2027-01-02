# Prefer / Avoid examples

Use these when applying [SKILL.md](SKILL.md). Keep one locale catalog per file in real projects. Side-by-side `en.json` / `fr.json` blocks are illustrations only.

## Contents

- Nested catalogs
- Key names
- Interpolation
- Placeholders
- Plurals
- Gender and select
- Links and markup
- Source locale
- File layout
- RTL
- Length and extraction
- What not to store

## Nested catalogs

Prefer:

```json
{
  "auth": {
    "login": {
      "title": "Sign in",
      "submit": "Continue"
    }
  },
  "checkout": {
    "submit": "Pay now"
  }
}
```

Avoid:

```json
{
  "auth_login_title": "Sign in",
  "auth_login_submit": "Continue",
  "checkout_page_submit_button": "Pay now"
}
```

## Key names

Prefer:

```json
{
  "checkout": {
    "submit": "Pay now",
    "loginTitle": "Sign in"
  },
  "dialog": { "close": "Close" },
  "ticket": { "close": "Close ticket" }
}
```

Avoid:

```json
{
  "Pay now": "Pay now",
  "blueButton": "Pay now",
  "title1": "Sign in",
  "close": "Close"
}
```

## Interpolation

Prefer:

```json
{
  "welcome": "Welcome, {name}.",
  "emailLabel": "Email: {email}"
}
```

Avoid:

```json
{
  "welcomePrefix": "Welcome,",
  "welcomeSuffix": ".",
  "emailLabel": "Email"
}
```

## Placeholders

Prefer (`fr.json`):

```json
{
  "welcome": "Bienvenue, {name}."
}
```

Avoid (`fr.json`):

```json
{
  "welcome": "Bienvenue, {nom}."
}
```

## Plurals

Prefer:

```json
{
  "cart": {
    "itemCount": {
      "one": "{count} item",
      "other": "{count} items"
    }
  }
}
```

Avoid:

```json
{
  "cart": {
    "itemCount": "1 item / {n} items"
  }
}
```

Prefer the extra categories a target language needs:

```json
{
  "cart": {
    "itemCount": {
      "one": "{count} element",
      "few": "{count} elementy",
      "many": "{count} elementów",
      "other": "{count} elementu"
    }
  }
}
```

## Gender and select

Prefer:

```json
{
  "profile": {
    "invited": {
      "male": "{name} accepted his invite.",
      "female": "{name} accepted her invite.",
      "other": "{name} accepted their invite."
    }
  }
}
```

Avoid:

```json
{
  "profile": {
    "invited": "{name} accepted his/her invite.",
    "items": "{count} item(s)"
  }
}
```

## Links and markup

Prefer:

```json
{
  "continue": "Read the {docs} before you continue.",
  "docsLink": "billing docs"
}
```

Avoid:

```json
{
  "continuePrefix": "Read the",
  "continueLink": "docs",
  "continueSuffix": "before you continue.",
  "clickHere": "Click here"
}
```

Prefer a moved link in `fr.json`:

```json
{
  "continue": "Avant de continuer, lisez les {docs}.",
  "docsLink": "docs de facturation"
}
```

Prefer the same tag names:

```json
{
  "terms": "By continuing you agree to the <terms>Terms of Service</terms>."
}
```

```json
{
  "terms": "En continuant, vous acceptez les <terms>Conditions d’utilisation</terms>."
}
```

Avoid broken or translated tags:

```json
{
  "terms": "By continuing you agree to the <terms>Terms of Service</a>."
}
```

```json
{
  "terms": "En continuant, vous acceptez les <conditions>Conditions d’utilisation</conditions>."
}
```

Prefer placeholders for product names and SKUs:

```json
{
  "invite": "Invite a teammate to {product}.",
  "skuHint": "Use code {sku} at checkout."
}
```

## Source locale

Prefer an empty value in `fr.json` until translated:

```json
{
  "checkout": { "submit": "" }
}
```

Avoid pasting English into `fr.json`:

```json
{
  "checkout": { "submit": "Pay now" }
}
```

Prefer updating every locale when meaning changes:

```json
{ "checkout": { "submit": "Confirm payment" } }
```

```json
{ "checkout": { "submit": "Confirmer le paiement" } }
```

Avoid leaving the old translation:

```json
{ "checkout": { "submit": "Payer" } }
```

## File layout

Prefer one locale per file (`fr.json`):

```json
{
  "checkout": { "submit": "Payer" }
}
```

Avoid nesting languages:

```json
{
  "en": { "checkout": { "submit": "Pay now" } },
  "fr": { "checkout": { "submit": "Payer" } }
}
```

Prefer regional files when copy differs:

```json
{ "cart": { "add": "Adicionar ao carrinho" } }
```

```json
{ "cart": { "add": "Adicionar ao cesto" } }
```

Prefer matching namespace files:

```
locales/en/common.json
locales/en/checkout.json
locales/fr/common.json
locales/fr/checkout.json
```

## RTL

Prefer:

```json
{
  "pager": { "previous": "Previous", "next": "Next" },
  "emailLabel": "Email: {email}"
}
```

Avoid:

```json
{
  "pager": { "previous": "← Back", "next": "Forward →" },
  "emailLabel": "Email"
}
```

Prefer a translated sentence around names and numbers:

```json
{
  "openApp": "افتح {product} للمتابعة.",
  "orderTotal": "الإجمالي: {amount}"
}
```

## Length and extraction

Prefer:

```json
{
  "save": "Save changes",
  "cart": "Add to cart"
}
```

Avoid:

```json
{
  "save": " Save changes ",
  "cart": "Add to bag",
  "hint": "Save your work\nbefore you leave this page"
}
```

Prefer catalog keys for UI, errors, and email:

```json
{
  "checkout": {
    "submit": "Pay now",
    "empty": "Your cart is empty.",
    "submitAria": "Pay for the items in your cart"
  },
  "errors": {
    "cardDeclined": "The card was declined. Try another card."
  },
  "inviteEmail": {
    "subject": "You are invited to {project}",
    "body": "{name} invited you to edit translations."
  }
}
```

## What not to store

Prefer nested ids and a date placeholder:

```json
{
  "onboarding": {
    "steps": {
      "create": "Create a project",
      "invite": "Invite a teammate"
    }
  },
  "invoiceDue": "Due {date}"
}
```

Avoid arrays, hand-formatted dates, secrets, routes, and CSS:

```json
{
  "onboarding": {
    "steps": ["Create a project", "Invite a teammate"]
  },
  "invoiceDue": "Due 01/02/2027",
  "apiToken": "sk_live_51H...",
  "checkoutRoute": "/checkout",
  "saveButtonClass": "btn-primary"
}
```
