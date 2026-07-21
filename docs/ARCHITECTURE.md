# Guardian Consent Architecture

## Target architecture

```mermaid
flowchart TB
    subgraph experience[Experience layer]
        Minor[Minor registration]
        Guardian[Guardian portal]
        Reviewer[Privacy review desk]
        Status[Status and receipt]
    end

    Next[Next.js App Router]
    Application[Consent application service]
    Policy[State machine and policy engine]

    subgraph providers[Provider adapters]
        Identity[Identity and age]
        Notify[Email and OTP]
        Evidence[Evidence scanning]
    end

    subgraph storage[Protected data layer]
        DB[(PostgreSQL)]
        Objects[(Private object storage)]
        Audit[(Append-only audit log)]
    end

    experience --> Next
    Next --> Application
    Application --> Policy
    Application --> providers
    Policy --> DB
    Evidence --> Objects
    Application --> Audit
```

The browser receives only display-safe case data and short-lived evidence links. Identity-provider, notification, signing, and storage credentials remain on the server.

## End-to-end sequence

```mermaid
sequenceDiagram
    actor M as Minor
    actor G as Guardian
    participant App as Next.js application
    participant ID as Identity provider
    actor R as Privacy reviewer
    participant A as Audit log

    M->>App: Register with date of birth
    App->>App: Apply child threshold
    M->>App: Provide guardian contact
    App-->>G: Send single-use invitation
    G->>App: Verify contact with OTP
    App->>ID: Check adult identity and age
    ID-->>App: Verified token/result
    G->>App: Submit authority evidence and consent
    App->>A: Record notice, purposes, evidence hash
    App-->>R: Create review task
    R->>App: Approve, reject, or request information
    App->>A: Append reviewer decision
    App-->>G: Send decision and receipt/status
```

## Consent state machine

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> GuardianInvited: invitation sent
    GuardianInvited --> IdentityVerified: contact and adult checks pass
    IdentityVerified --> PendingReview: evidence and consent submitted
    PendingReview --> InformationRequested: reviewer needs clarification
    InformationRequested --> PendingReview: guardian resubmits
    PendingReview --> Approved: reviewer approves
    PendingReview --> Rejected: reviewer rejects
    Approved --> Withdrawn: optional consent withdrawn
    Rejected --> [*]
    Withdrawn --> [*]
```

The current prototype implements all states above except a separate `withdrawn` terminal state; production should add withdrawal and downstream propagation before release.

## Suggested production modules

| Module | Responsibility | Security boundary |
|---|---|---|
| `case-service` | Case creation, state transition, SLA | Server only |
| `policy-service` | Age threshold, purpose requirements, exemptions | Server only, versioned rules |
| `identity-adapter` | Existing verified account or authorised identity/age token | Server-only credentials |
| `evidence-service` | Upload grant, malware scan, encryption, evidence metadata | Private bucket; no public objects |
| `notification-service` | Invitation, OTP, reminders, decisions | Redacted templates and rate limits |
| `receipt-service` | Notice version, granted purposes, timestamp, signature | Signed and immutable |
| `audit-service` | Append-only transition and access events | Separate write path and retention policy |

## Core data model

```mermaid
erDiagram
    CONSENT_CASE ||--|| MINOR_PROFILE : contains
    CONSENT_CASE ||--|| GUARDIAN_PROFILE : names
    CONSENT_CASE ||--o{ VERIFICATION : verifies
    CONSENT_CASE ||--o{ EVIDENCE : supports
    CONSENT_CASE ||--o{ PURPOSE_DECISION : records
    CONSENT_CASE ||--o{ AUDIT_EVENT : emits
    CONSENT_CASE ||--o| REVIEW_DECISION : receives

    CONSENT_CASE {
      uuid id
      string status
      string policyVersion
      datetime createdAt
    }
    VERIFICATION {
      string method
      string providerReference
      datetime verifiedAt
    }
    PURPOSE_DECISION {
      string purposeId
      boolean granted
      string noticeVersion
    }
    AUDIT_EVENT {
      string eventType
      string actorId
      string payloadHash
      datetime occurredAt
    }
```

## Non-functional requirements

- Encrypt personal data and evidence in transit and at rest; manage keys separately.
- Use single-use, high-entropy guardian links with short expiry and replay protection.
- Apply OTP throttling, retry ceilings, abuse detection, and invitation rate limits.
- Store provider references or virtual tokens where possible instead of identity-document copies.
- Use RBAC/ABAC for reviewer access and record evidence views in the audit log.
- Version every privacy notice and policy evaluation so a receipt can be reproduced.
- Define retention per artifact, purpose, and applicable law; automate erasure and legal holds.
- Propagate consent withdrawal to every processor and downstream system.
- Add observability without placing personal data, OTPs, or document names in logs.
