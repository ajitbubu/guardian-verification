# ID-PRIVACY Guardian Consent

A working Next.js prototype for DPDP-aligned guardian consent. It covers minor registration, guardian invitation, OTP and adult verification, evidence submission, purpose-specific consent, privacy-team review, decision branching, status tracking, and receipt download.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Use OTP `483921` in the verification step. Upload any PDF, JPG, or PNG file up to 5 MB as relationship evidence. After submitting the package, open **Review desk** and choose approve, request information, or reject.

## Included views

- **Consent journey** — all five user-facing steps and status outcomes
- **Review desk** — privacy-review evidence, automated checks, and decision dialogs
- **Validation rules** — implementation matrix for every key field and transition
- **Architecture** — application layers and production integration seams

## Project map

```text
src/
├── app/
│   ├── globals.css                     # responsive visual system
│   ├── layout.tsx                      # metadata, fonts, root shell
│   └── page.tsx                        # server-rendered entry point
├── components/
│   ├── brand-mark.tsx                  # product mark
│   └── guardian-consent-app.tsx        # interactive prototype and state transitions
└── lib/
    └── guardian-consent.ts             # domain types, schemas, labels, seed case
docs/
├── ARCHITECTURE.md
└── IMPLEMENTATION_GUIDE.md
```

## Checks

```bash
npm run lint
npm run build
```

The prototype intentionally keeps data in browser memory so stakeholders can exercise the flow without infrastructure. Before production use, move all mutations to authenticated server endpoints, use encrypted persistence and private object storage, integrate an approved adult identity/age provider, and append every state transition to an audit store.

See [Architecture](docs/ARCHITECTURE.md) and the [step-by-step implementation guide](docs/IMPLEMENTATION_GUIDE.md).

## Regulatory basis

The experience is informed by:

- [Digital Personal Data Protection Act, 2023](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf), particularly sections 5, 6, 8, and 9.
- [Digital Personal Data Protection Rules, 2025](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf), particularly rules 3 and 10.

This is an implementation prototype, not legal advice. Confirm scope, exemptions, retention, notice wording, and commencement dates with qualified counsel before deployment.
