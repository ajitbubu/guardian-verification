# Step-by-Step Next.js Implementation Guide

## 1. Scaffold the application

This project uses Next.js 16, React 19.2, TypeScript, the App Router, Tailwind CSS 4, Zod, and Lucide icons.

```bash
npx create-next-app@latest guardian-consent \
  --yes --typescript --tailwind --eslint --app --src-dir \
  --import-alias "@/*" --turbopack --use-npm
cd guardian-consent
npm install zod lucide-react
```

The root `page.tsx` remains a Server Component. Only the interactive experience is marked with `"use client"`:

```tsx
import { GuardianConsentApp } from "@/components/guardian-consent-app";

export default function Home() {
  return <GuardianConsentApp />;
}
```

## 2. Define the domain and state machine

`src/lib/guardian-consent.ts` contains the shared case status, verification method, purpose, and case types.

```ts
export type CaseStatus =
  | "draft"
  | "invitation_sent"
  | "identity_verified"
  | "pending_review"
  | "information_requested"
  | "approved"
  | "rejected";
```

Never accept an arbitrary status from the browser in production. Model allowed transitions on the server:

```ts
const allowedTransitions: Record<CaseStatus, CaseStatus[]> = {
  draft: ["invitation_sent"],
  invitation_sent: ["identity_verified"],
  identity_verified: ["pending_review"],
  pending_review: ["information_requested", "approved", "rejected"],
  information_requested: ["pending_review"],
  approved: [],
  rejected: [],
};
```

## 3. Add validation

The prototype uses Zod schemas for the minor and guardian fields and explicit validation for files, OTP, purpose selection, and declarations.

```ts
export const minorSchema = z.object({
  fullName: z.string().trim().min(2),
  dateOfBirth: z.string()
    .refine((value) => new Date(value) <= new Date())
    .refine((value) => getAge(value) < 18),
  email: z.string().email(),
  service: z.string().min(2),
});
```

Client validation improves usability. Repeat the same checks server-side, including MIME detection from file bytes rather than trusting the filename or browser-provided content type.

## 4. Build the five experience steps

`src/components/guardian-consent-app.tsx` contains:

1. `MinorRegistration` — collects minimum registration data and applies the child threshold.
2. `GuardianInvitation` — validates guardian contact and previews the secure invitation.
3. `GuardianVerification` — proves contact ownership and selects an adult identity/age path.
4. `EvidenceAndConsent` — validates evidence and records granular purpose choices.
5. `StatusTracking` — shows the timeline, reviewer note, decision, and receipt.

The prototype holds the case in React state:

```tsx
const [guardianCase, setGuardianCase] = useState<GuardianCase>(initialCase);
const [activeStep, setActiveStep] = useState(0);
```

For production, load only the case summary in a Server Component and pass it into small interactive Client Components. Do not place identity-provider payloads or raw evidence in client state.

## 5. Implement guardian verification

Support the Rule 10 patterns through provider adapters:

- Reliable identity and age details already held for an existing verified adult account.
- Identity/age details voluntarily provided by the adult.
- A virtual token issued by an authorised entity, including a notified Digital Locker service provider.

Use a server-side adapter contract:

```ts
export interface AdultVerificationProvider {
  begin(input: { caseId: string; guardianId: string }): Promise<{ redirectUrl: string }>;
  complete(input: { state: string; code: string }): Promise<{
    adult: boolean;
    providerReference: string;
    verifiedAt: Date;
  }>;
}
```

Store the provider reference and verification result, not more identity data than necessary.

## 6. Implement secure evidence upload

Use a two-step upload flow:

1. Authenticated server endpoint creates a short-lived upload grant for a private bucket.
2. After upload, a worker validates MIME, scans malware, encrypts, hashes, and marks the evidence ready.

Do not expose permanent object URLs. Reviewers should receive short-lived, access-logged download URLs.

Suggested metadata:

```ts
type EvidenceRecord = {
  id: string;
  caseId: string;
  kind: "relationship" | "guardian_identity";
  objectKey: string;
  sha256: string;
  scanStatus: "pending" | "clean" | "blocked";
  retentionUntil: Date;
};
```

## 7. Record consent as evidence

Each submission should bind:

- Guardian and case identifiers
- Adult-verification provider reference
- Purpose IDs and separate granted/declined values
- Itemised personal data and service description
- Notice and policy versions
- Timestamp, locale, channel, and affirmative-action event
- Evidence hashes, not only filenames

Generate a signed receipt after approval and provide a comparable path for consent review and withdrawal.

## 8. Add reviewer authorization and decision handling

The prototype’s `ReviewDesk` demonstrates automated checks and all three decisions. In production, implement the mutation on the server and protect it with reviewer authorization.

```ts
export async function decideCase(input: {
  caseId: string;
  action: "approve" | "request_information" | "reject";
  note: string;
}) {
  const reviewer = await requireRole("privacy_reviewer");
  const consentCase = await loadCaseForUpdate(input.caseId);
  assertAllowedTransition(consentCase.status, input.action);
  await transaction(async (tx) => {
    await updateCase(tx, consentCase, input);
    await appendAuditEvent(tx, reviewer, consentCase, input);
    await enqueueNotification(tx, consentCase, input.action);
  });
}
```

Use a database transaction or transactional outbox so a decision and its audit/notification event cannot drift apart.

## 9. Add persistence and audit

Recommended storage separation:

- PostgreSQL for cases, identities, purpose decisions, workflow tasks, and outbox events.
- Private object storage for encrypted evidence.
- Append-only audit storage for transitions, access, notice delivery, consent, withdrawal, and deletion.

Every state change should include the actor, authorization context, old/new state, timestamp, policy version, correlation ID, and payload hash.

## 10. Add security and operational controls

- Session protection, MFA for reviewers, CSRF protection, and strict RBAC/ABAC.
- Rate limiting for registration, invitations, OTP requests, OTP attempts, and evidence downloads.
- Content Security Policy, secure headers, dependency scanning, and secret management.
- PII-safe structured logging, OpenTelemetry traces, SLA metrics, and alerting.
- Idempotency keys for all mutations and replay protection for guardian links/provider callbacks.
- Retention and erasure workers, plus legal-hold support.
- Automated tests for every allowed and forbidden transition.

## 11. Verify and deploy

```bash
npm run lint
npm run build
npm run start
```

Before release, add unit tests for age calculation and schemas, state-machine tests, integration tests for providers/storage, and Playwright journeys for approval, rejection, information request/resubmission, expired link, incorrect OTP, unsafe file, and consent withdrawal.

## Regulatory mapping

| Product control | Primary basis |
|---|---|
| Child threshold and parent/lawful guardian | DPDP Act definitions and section 9 |
| Verifiable parent consent before processing | DPDP Act section 9(1) |
| Adult identity/age check and authorised token paths | DPDP Rules 2025, rule 10 |
| Clear, purpose-specific consent | DPDP Act sections 5–6; Rules 2025, rule 3 |
| Evidence, receipt, and auditability | DPDP Act section 6(10) and general obligations |
| Withdrawal path and downstream cessation | DPDP Act section 6(4)–(6) |

Authoritative sources: [DPDP Act, 2023](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf) and [DPDP Rules, 2025](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf).
