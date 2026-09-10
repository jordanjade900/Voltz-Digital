# Voltz Digital

Conversion-focused agency website for Voltz Digital, a web design and development business based in Kingston, Jamaica.

## Current funnel

- Prospects start a project through the Netlify project-enquiry form.
- Qualified prospects discuss a package before checkout.
- Voltz Digital manages hosting for every website package.
- Payments are processed through WHOP.
- Confirmed clients complete the published Google onboarding form and upload brand assets there.
- Passwords, payment details, and access codes are never collected through the website or onboarding form.

## Local setup

```bash
npm install
npm run dev
```

Run `npm run lint` and `npm run build` before deployment.

## Optional analytics

Copy `.env.example` to `.env` and add either or both identifiers:

```text
VITE_META_PIXEL_ID=
VITE_GA_MEASUREMENT_ID=
```

No tracking script is loaded when its identifier is blank.

## Deployment

The project is configured for Netlify. Netlify detects the hidden `project-inquiry` form in `index.html`, while the React form submits matching fields from the contact section.

## Security note

Do not commit client submissions, credentials, `.env` files, or account-access information. Historical commits that contained sensitive data should be removed with a reviewed history rewrite before the branch is force-pushed.
