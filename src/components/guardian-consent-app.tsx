"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Download,
  FileCheck2,
  FileText,
  Fingerprint,
  Info,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  Mail,
  Network,
  RefreshCcw,
  Search,
  Send,
  ShieldCheck,
  Upload,
  UserRound,
  UsersRound,
  X,
  XCircle,
} from "lucide-react";
import { FormEvent, ReactNode, useRef, useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import {
  CaseStatus,
  GuardianCase,
  getAge,
  getZodErrors,
  guardianSchema,
  initialCase,
  minorSchema,
  otpSchema,
  statusLabels,
  VerificationMethod,
} from "@/lib/guardian-consent";

type View = "journey" | "review" | "rules" | "architecture";
type Toast = { title: string; message: string } | null;

const journeySteps = [
  { title: "Minor details", helper: "Age check" },
  { title: "Guardian invitation", helper: "Contact details" },
  { title: "Verify guardian", helper: "Identity & adult check" },
  { title: "Evidence & consent", helper: "Purpose selection" },
  { title: "Track status", helper: "Decision & receipt" },
];

export function GuardianConsentApp() {
  const [view, setView] = useState<View>("journey");
  const [activeStep, setActiveStep] = useState(0);
  const [guardianCase, setGuardianCase] = useState<GuardianCase>(initialCase);
  const [toast, setToast] = useState<Toast>(null);
  const [decision, setDecision] = useState<"approve" | "request" | "reject" | null>(null);

  function notify(title: string, message: string) {
    setToast({ title, message });
    window.setTimeout(() => setToast(null), 3500);
  }

  function resetDemo() {
    setGuardianCase(initialCase);
    setActiveStep(0);
    setView("journey");
    setDecision(null);
    notify("Demo reset", "The guardian-consent case is back at registration.");
  }

  function goToStatus() {
    setView("journey");
    setActiveStep(4);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <BrandMark />
        <nav className="primary-nav" aria-label="Primary navigation">
          <NavButton active={view === "journey"} icon={<UsersRound size={17} />} onClick={() => setView("journey")}>
            Consent journey
          </NavButton>
          <NavButton active={view === "review"} icon={<LayoutDashboard size={17} />} onClick={() => setView("review")}>
            Review desk
            {guardianCase.status === "pending_review" && <span className="nav-count">1</span>}
          </NavButton>
          <NavButton active={view === "rules"} icon={<FileCheck2 size={17} />} onClick={() => setView("rules")}>
            Validation rules
          </NavButton>
          <NavButton active={view === "architecture"} icon={<Network size={17} />} onClick={() => setView("architecture")}>
            Architecture
          </NavButton>
        </nav>
        <div className="topbar-actions">
          <button className="icon-button" aria-label="Notifications"><Bell size={19} /></button>
          <button className="avatar-button" aria-label="Open profile menu">
            <span>AS</span>
            <ChevronDown size={14} />
          </button>
        </div>
      </header>

      {view === "journey" && (
        <JourneyView
          guardianCase={guardianCase}
          setGuardianCase={setGuardianCase}
          activeStep={activeStep}
          setActiveStep={setActiveStep}
          notify={notify}
          openReview={() => setView("review")}
        />
      )}
      {view === "review" && (
        <ReviewDesk
          guardianCase={guardianCase}
          setDecision={setDecision}
          goToStatus={goToStatus}
        />
      )}
      {view === "rules" && <ValidationRules />}
      {view === "architecture" && <ArchitectureView />}

      <button className="reset-button" onClick={resetDemo} title="Reset the prototype">
        <RefreshCcw size={15} /> Reset demo
      </button>

      {decision && (
        <DecisionDialog
          action={decision}
          guardianCase={guardianCase}
          onClose={() => setDecision(null)}
          onConfirm={(status, note) => {
            setGuardianCase((current) => ({ ...current, status, reviewNote: note }));
            setDecision(null);
            goToStatus();
            notify(
              status === "approved" ? "Consent approved" : status === "rejected" ? "Case rejected" : "Information requested",
              `Case ${guardianCase.id} has been updated and the guardian has been notified.`,
            );
          }}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          <span className="toast-icon"><Check size={17} /></span>
          <span><strong>{toast.title}</strong><small>{toast.message}</small></span>
          <button onClick={() => setToast(null)} aria-label="Dismiss notification"><X size={15} /></button>
        </div>
      )}
    </div>
  );
}

function NavButton({ active, icon, children, onClick }: { active: boolean; icon: ReactNode; children: ReactNode; onClick: () => void }) {
  return <button className={`nav-button ${active ? "active" : ""}`} onClick={onClick}>{icon}{children}</button>;
}

function JourneyView({
  guardianCase,
  setGuardianCase,
  activeStep,
  setActiveStep,
  notify,
  openReview,
}: {
  guardianCase: GuardianCase;
  setGuardianCase: React.Dispatch<React.SetStateAction<GuardianCase>>;
  activeStep: number;
  setActiveStep: (step: number) => void;
  notify: (title: string, message: string) => void;
  openReview: () => void;
}) {
  return (
    <main className="journey-layout">
      <aside className="journey-sidebar">
        <div className="case-label">Consent request <span>#{guardianCase.id}</span></div>
        <h1>Guardian consent</h1>
        <p>Complete the steps to safely activate a minor&apos;s account.</p>

        <ol className="stepper">
          {journeySteps.map((step, index) => {
            const complete = index < activeStep || (index === 4 && guardianCase.status === "approved");
            return (
              <li key={step.title} className={`${index === activeStep ? "current" : ""} ${complete ? "complete" : ""}`}>
                <button onClick={() => index <= activeStep && setActiveStep(index)} disabled={index > activeStep}>
                  <span className="step-number">{complete ? <Check size={15} /> : index + 1}</span>
                  <span><strong>{step.title}</strong><small>{step.helper}</small></span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="privacy-note">
          <LockKeyhole size={17} />
          <span><strong>Privacy by design</strong><small>Evidence is encrypted and retained only for the configured legal period.</small></span>
        </div>
      </aside>

      <section className="journey-content">
        <div className="content-header">
          <div>
            <span className="eyebrow">Step {activeStep + 1} of {journeySteps.length}</span>
            <h2>{journeySteps[activeStep].title}</h2>
          </div>
          <StatusBadge status={guardianCase.status} />
        </div>

        {activeStep === 0 && (
          <MinorRegistration guardianCase={guardianCase} setGuardianCase={setGuardianCase} onNext={() => setActiveStep(1)} />
        )}
        {activeStep === 1 && (
          <GuardianInvitation
            guardianCase={guardianCase}
            setGuardianCase={setGuardianCase}
            onBack={() => setActiveStep(0)}
            onSent={() => {
              setGuardianCase((current) => ({ ...current, status: "invitation_sent" }));
              setActiveStep(2);
              notify("Invitation sent", `A secure link was sent to ${guardianCase.guardian.email}.`);
            }}
          />
        )}
        {activeStep === 2 && (
          <GuardianVerification
            guardianCase={guardianCase}
            setGuardianCase={setGuardianCase}
            onBack={() => setActiveStep(1)}
            onVerified={() => {
              setGuardianCase((current) => ({ ...current, status: "identity_verified" }));
              setActiveStep(3);
              notify("Guardian verified", "Adult identity and contact ownership checks passed.");
            }}
          />
        )}
        {activeStep === 3 && (
          <EvidenceAndConsent
            guardianCase={guardianCase}
            setGuardianCase={setGuardianCase}
            onBack={() => setActiveStep(2)}
            onSubmit={() => {
              setGuardianCase((current) => ({ ...current, status: "pending_review", reviewNote: "" }));
              setActiveStep(4);
              notify("Submitted for review", "The privacy team has received the guardian consent package.");
            }}
          />
        )}
        {activeStep === 4 && (
          <StatusTracking
            guardianCase={guardianCase}
            onOpenReview={openReview}
            onProvideInfo={() => setActiveStep(3)}
          />
        )}
      </section>
    </main>
  );
}

function MinorRegistration({ guardianCase, setGuardianCase, onNext }: { guardianCase: GuardianCase; setGuardianCase: React.Dispatch<React.SetStateAction<GuardianCase>>; onNext: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const age = guardianCase.minor.dateOfBirth ? getAge(guardianCase.minor.dateOfBirth) : null;

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = minorSchema.safeParse(guardianCase.minor);
    if (!result.success) {
      setErrors(getZodErrors(result.error));
      return;
    }
    setErrors({});
    onNext();
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <div className="form-intro">
        <span className="intro-icon lavender"><UserRound size={22} /></span>
        <div><h3>Tell us about the young person</h3><p>We use the date of birth only to determine whether guardian consent is required.</p></div>
      </div>
      <div className="form-grid two-columns">
        <Field label="Full legal name" error={errors.fullName}>
          <input value={guardianCase.minor.fullName} onChange={(e) => setGuardianCase((c) => ({ ...c, minor: { ...c.minor, fullName: e.target.value } }))} placeholder="Enter full name" />
        </Field>
        <Field label="Date of birth" error={errors.dateOfBirth} hint={age !== null && age >= 0 ? `Calculated age: ${age}` : undefined}>
          <input type="date" value={guardianCase.minor.dateOfBirth} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setGuardianCase((c) => ({ ...c, minor: { ...c.minor, dateOfBirth: e.target.value } }))} />
        </Field>
        <Field label="Email address" error={errors.email}>
          <input type="email" value={guardianCase.minor.email} onChange={(e) => setGuardianCase((c) => ({ ...c, minor: { ...c.minor, email: e.target.value } }))} placeholder="name@example.com" />
        </Field>
        <Field label="Requested service" error={errors.service}>
          <div className="select-wrap"><select value={guardianCase.minor.service} onChange={(e) => setGuardianCase((c) => ({ ...c, minor: { ...c.minor, service: e.target.value } }))}><option value="">Select service</option><option>Learning Hub</option><option>Community Space</option><option>Skills Studio</option></select><ChevronDown size={16} /></div>
        </Field>
      </div>
      <div className="info-banner"><Info size={18} /><span><strong>Why a guardian is needed</strong>Under the configured DPDP child threshold, users below 18 require verifiable consent from a parent or lawful guardian before personal data is processed.</span></div>
      <FormActions><span /><button className="primary-button" type="submit">Continue <ArrowRight size={17} /></button></FormActions>
    </form>
  );
}

function GuardianInvitation({ guardianCase, setGuardianCase, onBack, onSent }: { guardianCase: GuardianCase; setGuardianCase: React.Dispatch<React.SetStateAction<GuardianCase>>; onBack: () => void; onSent: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = guardianSchema.safeParse(guardianCase.guardian);
    if (!result.success) {
      setErrors(getZodErrors(result.error));
      return;
    }
    if (!confirmed) {
      setErrors({ confirmation: "Confirm that these details belong to the guardian." });
      return;
    }
    setErrors({});
    onSent();
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <div className="form-intro"><span className="intro-icon mint"><Mail size={22} /></span><div><h3>Invite a parent or lawful guardian</h3><p>We will send a secure, single-use verification link to this person.</p></div></div>
      <div className="form-grid two-columns">
        <Field label="Guardian's full legal name" error={errors.fullName}><input value={guardianCase.guardian.fullName} onChange={(e) => setGuardianCase((c) => ({ ...c, guardian: { ...c.guardian, fullName: e.target.value } }))} /></Field>
        <Field label="Relationship to minor" error={errors.relationship}><div className="select-wrap"><select value={guardianCase.guardian.relationship} onChange={(e) => setGuardianCase((c) => ({ ...c, guardian: { ...c.guardian, relationship: e.target.value } }))}><option value="">Select relationship</option><option>Mother</option><option>Father</option><option>Lawful guardian</option><option>Court-appointed guardian</option></select><ChevronDown size={16} /></div></Field>
        <Field label="Email address" error={errors.email}><input type="email" value={guardianCase.guardian.email} onChange={(e) => setGuardianCase((c) => ({ ...c, guardian: { ...c.guardian, email: e.target.value } }))} /></Field>
        <Field label="Mobile number" error={errors.phone}><input type="tel" value={guardianCase.guardian.phone} onChange={(e) => setGuardianCase((c) => ({ ...c, guardian: { ...c.guardian, phone: e.target.value } }))} /></Field>
      </div>
      <label className={`check-row ${errors.confirmation ? "has-error" : ""}`}><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} /><span className="custom-check"><Check size={13} /></span><span>I confirm these contact details belong to the parent or lawful guardian.</span></label>
      {errors.confirmation && <p className="standalone-error"><AlertCircle size={14} />{errors.confirmation}</p>}
      <div className="preview-card"><span className="preview-avatar">PM</span><div><small>Invitation preview</small><strong>Consent requested for {guardianCase.minor.fullName}</strong><p>{guardianCase.minor.service} · Link expires in 24 hours</p></div><Send size={19} /></div>
      <FormActions><button className="secondary-button" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="primary-button" type="submit">Send secure invitation <Send size={17} /></button></FormActions>
    </form>
  );
}

function GuardianVerification({ guardianCase, setGuardianCase, onBack, onVerified }: { guardianCase: GuardianCase; setGuardianCase: React.Dispatch<React.SetStateAction<GuardianCase>>; onBack: () => void; onVerified: () => void }) {
  const [otp, setOtp] = useState("483921");
  const [otpError, setOtpError] = useState("");
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const otpRef = useRef<HTMLInputElement>(null);

  function verify(event: FormEvent) {
    event.preventDefault();
    const result = otpSchema.safeParse(otp);
    if (!result.success || otp !== "483921") {
      setOtpError(result.success ? "The OTP is incorrect. Use 483921 for this prototype." : result.error.issues[0].message);
      otpRef.current?.focus();
      return;
    }
    if (!adultConfirmed) {
      setOtpError("Confirm that you are an adult parent or lawful guardian.");
      return;
    }
    setOtpError("");
    onVerified();
  }

  const methods: { id: VerificationMethod; icon: ReactNode; title: string; helper: string; tag?: string }[] = [
    { id: "digilocker", icon: <Fingerprint size={20} />, title: "Digital Locker", helper: "Verify with a consented government-issued credential", tag: "Recommended" },
    { id: "account", icon: <ShieldCheck size={20} />, title: "Verified account", helper: "Use an existing adult account with prior verification" },
    { id: "document", icon: <FileText size={20} />, title: "Document review", helper: "Upload an identity document for manual review" },
  ];

  return (
    <form className="form-card" onSubmit={verify} noValidate>
      <div className="guardian-welcome"><span className="shield-large"><ShieldCheck size={28} /></span><div><span className="eyebrow">Secure guardian link</span><h3>Welcome, {guardianCase.guardian.fullName}</h3><p>{guardianCase.minor.fullName} has named you as their {guardianCase.guardian.relationship.toLowerCase()}.</p></div></div>
      <div className="section-label"><span>1</span><div><strong>Confirm contact ownership</strong><small>Enter the OTP sent to {guardianCase.guardian.phone}</small></div></div>
      <Field label="6-digit verification code" error={otpError} hint="Prototype code: 483921">
        <div className="otp-row"><input ref={otpRef} className="otp-input" inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} /><button type="button" className="text-button">Resend code</button></div>
      </Field>
      <div className="section-label with-margin"><span>2</span><div><strong>Choose adult identity verification</strong><small>Select one privacy-preserving method</small></div></div>
      <div className="method-list">
        {methods.map((method) => <label key={method.id} className={`method-card ${guardianCase.verificationMethod === method.id ? "selected" : ""}`}><input type="radio" name="method" checked={guardianCase.verificationMethod === method.id} onChange={() => setGuardianCase((c) => ({ ...c, verificationMethod: method.id }))} /><span className="method-radio" /><span className="method-icon">{method.icon}</span><span><strong>{method.title}{method.tag && <em>{method.tag}</em>}</strong><small>{method.helper}</small></span></label>)}
      </div>
      <label className="check-row"><input type="checkbox" checked={adultConfirmed} onChange={(e) => setAdultConfirmed(e.target.checked)} /><span className="custom-check"><Check size={13} /></span><span>I confirm that I am at least 18 years old and am the parent or lawful guardian of this minor.</span></label>
      <FormActions><button className="secondary-button" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="primary-button" type="submit"><KeyRound size={17} /> Verify securely</button></FormActions>
    </form>
  );
}

function EvidenceAndConsent({ guardianCase, setGuardianCase, onBack, onSubmit }: { guardianCase: GuardianCase; setGuardianCase: React.Dispatch<React.SetStateAction<GuardianCase>>; onBack: () => void; onSubmit: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [declaration, setDeclaration] = useState(false);
  const needsIdentityDocument = guardianCase.verificationMethod === "document";

  function submit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!guardianCase.evidence.relationshipFile) nextErrors.relationship = "Upload evidence of the guardian relationship.";
    if (needsIdentityDocument && !guardianCase.evidence.identityFile) nextErrors.identity = "Upload a valid identity document.";
    if (!guardianCase.purposes.find((purpose) => purpose.id === "account")?.granted) nextErrors.purposes = "Required account processing must be accepted to continue.";
    if (!declaration) nextErrors.declaration = "Confirm the consent declaration.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onSubmit();
  }

  function setFile(key: "identityFile" | "relationshipFile", file?: File) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrors((current) => ({ ...current, [key === "identityFile" ? "identity" : "relationship"]: "File must be 5 MB or smaller." }));
      return;
    }
    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
      setErrors((current) => ({ ...current, [key === "identityFile" ? "identity" : "relationship"]: "Use a PDF, JPG, or PNG file." }));
      return;
    }
    setGuardianCase((current) => ({ ...current, evidence: { ...current.evidence, [key]: file.name } }));
    setErrors((current) => ({ ...current, [key === "identityFile" ? "identity" : "relationship"]: "" }));
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      {guardianCase.status === "information_requested" && <div className="warning-banner"><AlertCircle size={19} /><span><strong>Additional information requested</strong>{guardianCase.reviewNote}</span></div>}
      <div className="form-intro"><span className="intro-icon peach"><FileCheck2 size={22} /></span><div><h3>Provide relationship evidence and consent</h3><p>Only the minimum evidence required for verification should be submitted.</p></div></div>
      <div className={`upload-grid ${needsIdentityDocument ? "two-columns" : ""}`}>
        <UploadBox title="Guardian relationship evidence" helper="Birth certificate, court order, or equivalent" fileName={guardianCase.evidence.relationshipFile} error={errors.relationship} onFile={(file) => setFile("relationshipFile", file)} />
        {needsIdentityDocument && <UploadBox title="Guardian identity document" helper="Government-issued photo identity document" fileName={guardianCase.evidence.identityFile} error={errors.identity} onFile={(file) => setFile("identityFile", file)} />}
      </div>
      <div className="purpose-heading"><div><h4>Review each processing purpose</h4><p>Optional purposes can be accepted or declined independently.</p></div><span>Granular consent</span></div>
      <div className="purpose-list">
        {guardianCase.purposes.map((purpose) => (
          <label key={purpose.id} className="purpose-row"><span><strong>{purpose.title}{purpose.required && <em>Required</em>}</strong><small>{purpose.description}</small></span><input type="checkbox" checked={purpose.granted} onChange={(e) => setGuardianCase((current) => ({ ...current, purposes: current.purposes.map((item) => item.id === purpose.id ? { ...item, granted: e.target.checked } : item) }))} /><span className="toggle" /></label>
        ))}
      </div>
      {errors.purposes && <p className="standalone-error"><AlertCircle size={14} />{errors.purposes}</p>}
      <label className={`check-row declaration ${errors.declaration ? "has-error" : ""}`}><input type="checkbox" checked={declaration} onChange={(e) => setDeclaration(e.target.checked)} /><span className="custom-check"><Check size={13} /></span><span>I have reviewed the notice in clear language and knowingly consent to the selected purposes. I understand that optional consent can be withdrawn.</span></label>
      {errors.declaration && <p className="standalone-error"><AlertCircle size={14} />{errors.declaration}</p>}
      <FormActions><button className="secondary-button" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="primary-button" type="submit">Sign and submit <ArrowRight size={17} /></button></FormActions>
    </form>
  );
}

function UploadBox({ title, helper, fileName, error, onFile }: { title: string; helper: string; fileName: string; error?: string; onFile: (file?: File) => void }) {
  return <label className={`upload-box ${error ? "has-error" : ""}`}><input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => onFile(e.target.files?.[0])} /><span className="upload-icon">{fileName ? <FileCheck2 size={23} /> : <Upload size={23} />}</span><strong>{fileName || title}</strong><small>{fileName ? "Ready to submit · Click to replace" : helper}</small><em>PDF, JPG or PNG · Max 5 MB</em>{error && <span className="upload-error"><AlertCircle size={13} />{error}</span>}</label>;
}

function StatusTracking({ guardianCase, onOpenReview, onProvideInfo }: { guardianCase: GuardianCase; onOpenReview: () => void; onProvideInfo: () => void }) {
  const isApproved = guardianCase.status === "approved";
  const isRejected = guardianCase.status === "rejected";
  const isRequested = guardianCase.status === "information_requested";
  const statusTitle = isApproved ? "Guardian consent approved" : isRejected ? "Consent request was not approved" : isRequested ? "More information is needed" : "Consent package is under review";
  const statusCopy = isApproved ? `${guardianCase.minor.fullName}'s account can now be activated for the approved purposes.` : isRejected ? "The privacy reviewer closed this request. Review the reason below before creating a new request." : isRequested ? "The reviewer needs an additional document or clarification before deciding." : "The privacy team is checking identity, authority, evidence, and the recorded consent choices.";

  function downloadReceipt() {
    const contents = [`Guardian consent receipt`, `Case: ${guardianCase.id}`, `Minor: ${guardianCase.minor.fullName}`, `Guardian: ${guardianCase.guardian.fullName}`, `Status: ${statusLabels[guardianCase.status]}`, `Purposes: ${guardianCase.purposes.filter((p) => p.granted).map((p) => p.title).join(", ")}`, `Generated: ${new Date().toISOString()}`].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([contents], { type: "text/plain" }));
    link.download = `${guardianCase.id}-consent-receipt.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="status-stack">
      <section className={`status-hero ${isApproved ? "approved" : isRejected ? "rejected" : isRequested ? "requested" : ""}`}>
        <span className="status-hero-icon">{isApproved ? <CheckCircle2 size={31} /> : isRejected ? <XCircle size={31} /> : isRequested ? <AlertCircle size={31} /> : <Clock3 size={31} />}</span>
        <div><span className="eyebrow">Case {guardianCase.id}</span><h3>{statusTitle}</h3><p>{statusCopy}</p></div>
        {isApproved && <button className="secondary-button" onClick={downloadReceipt}><Download size={16} /> Receipt</button>}
      </section>
      {(isRequested || isRejected) && <div className="review-note"><span>Reviewer note</span><p>{guardianCase.reviewNote || "No additional note was provided."}</p>{isRequested && <button className="primary-button" onClick={onProvideInfo}>Provide information <ArrowRight size={16} /></button>}</div>}
      <div className="status-card">
        <div className="status-card-header"><div><h3>Request timeline</h3><p>Last updated just now</p></div><StatusBadge status={guardianCase.status} /></div>
        <Timeline guardianCase={guardianCase} />
      </div>
      {guardianCase.status === "pending_review" && <div className="demo-callout"><span><CircleHelp size={20} /></span><div><strong>Continue the interactive prototype</strong><p>Open the privacy review desk to approve, reject, or request more information.</p></div><button className="primary-button" onClick={onOpenReview}>Open review desk <ArrowRight size={16} /></button></div>}
      <div className="summary-grid">
        <SummaryItem label="Minor" value={guardianCase.minor.fullName} helper={`${getAge(guardianCase.minor.dateOfBirth)} years old`} />
        <SummaryItem label="Guardian" value={guardianCase.guardian.fullName} helper={guardianCase.guardian.relationship} />
        <SummaryItem label="Verification" value="Adult identity confirmed" helper={guardianCase.verificationMethod === "digilocker" ? "Digital Locker" : guardianCase.verificationMethod === "account" ? "Verified account" : "Document review"} />
      </div>
    </div>
  );
}

function Timeline({ guardianCase }: { guardianCase: GuardianCase }) {
  const finalStatus = guardianCase.status;
  const items = [
    { title: "Minor registration completed", helper: guardianCase.createdAt, done: true },
    { title: "Guardian invitation accepted", helper: guardianCase.guardian.email, done: finalStatus !== "draft" },
    { title: "Guardian identity verified", helper: "Adult and contact checks passed", done: !["draft", "invitation_sent"].includes(finalStatus) },
    { title: "Evidence and consent submitted", helper: `${guardianCase.purposes.filter((p) => p.granted).length} purposes granted`, done: ["pending_review", "information_requested", "approved", "rejected"].includes(finalStatus) },
    { title: finalStatus === "approved" ? "Privacy review approved" : finalStatus === "rejected" ? "Privacy review rejected" : finalStatus === "information_requested" ? "Reviewer requested information" : "Privacy review", helper: ["approved", "rejected", "information_requested"].includes(finalStatus) ? "Decision recorded in audit log" : "Expected within 1 business day", done: ["approved", "rejected", "information_requested"].includes(finalStatus) },
  ];
  return <ol className="timeline">{items.map((item, index) => <li key={item.title} className={item.done ? "done" : index === 4 ? "active" : ""}><span>{item.done ? <Check size={14} /> : <Clock3 size={14} />}</span><div><strong>{item.title}</strong><small>{item.helper}</small></div></li>)}</ol>;
}

function ReviewDesk({ guardianCase, setDecision, goToStatus }: { guardianCase: GuardianCase; setDecision: (action: "approve" | "request" | "reject") => void; goToStatus: () => void }) {
  const ready = guardianCase.status === "pending_review";
  return (
    <main className="dashboard-page">
      <div className="page-heading"><div><span className="eyebrow">Privacy operations</span><h1>Guardian review desk</h1><p>Review verifiable consent evidence and record an auditable decision.</p></div><div className="reviewer-chip"><span>AS</span><div><strong>Ajit Sahu</strong><small>Privacy reviewer</small></div></div></div>
      <div className="metric-grid"><Metric icon={<Clock3 size={20} />} label="Awaiting review" value={ready ? "1" : "0"} tone="amber" /><Metric icon={<CheckCircle2 size={20} />} label="Approved today" value={guardianCase.status === "approved" ? "1" : "0"} tone="green" /><Metric icon={<AlertCircle size={20} />} label="Needs information" value={guardianCase.status === "information_requested" ? "1" : "0"} tone="purple" /><Metric icon={<ShieldCheck size={20} />} label="Within SLA" value="100%" tone="blue" /></div>
      <section className="review-panel">
        <div className="review-toolbar"><div className="search-box"><Search size={17} /><input aria-label="Search cases" placeholder="Search case, minor, or guardian" /></div><button className="filter-button">All statuses <ChevronDown size={15} /></button></div>
        <div className="case-row-header"><span>Case</span><span>People</span><span>Evidence</span><span>Risk checks</span><span>Status</span></div>
        <div className="case-row">
          <button className="case-id" onClick={goToStatus}><strong>{guardianCase.id}</strong><small>{guardianCase.createdAt}</small></button>
          <div><strong>{guardianCase.minor.fullName}</strong><small>Guardian: {guardianCase.guardian.fullName}</small></div>
          <div><strong>{guardianCase.evidence.relationshipFile || "Not submitted"}</strong><small>{guardianCase.verificationMethod}</small></div>
          <div className="checks"><span><Check size={12} /> Adult</span><span><Check size={12} /> Contact</span><span><Check size={12} /> Authority</span></div>
          <StatusBadge status={guardianCase.status} />
        </div>
      </section>
      <div className="review-detail-grid">
        <section className="review-detail-card">
          <div className="card-heading"><div><span className="eyebrow">Case {guardianCase.id}</span><h3>Consent package</h3></div><button className="icon-button"><span className="sr-only">More options</span>•••</button></div>
          <dl className="details-list"><Detail label="Minor" value={`${guardianCase.minor.fullName} · ${getAge(guardianCase.minor.dateOfBirth)} years`} /><Detail label="Guardian" value={`${guardianCase.guardian.fullName} · ${guardianCase.guardian.relationship}`} /><Detail label="Service" value={guardianCase.minor.service} /><Detail label="Identity method" value={guardianCase.verificationMethod === "digilocker" ? "Digital Locker credential" : guardianCase.verificationMethod === "account" ? "Existing verified account" : "Manual document review"} /></dl>
          <div className="evidence-preview"><span><FileCheck2 size={23} /></span><div><strong>{guardianCase.evidence.relationshipFile || "Relationship evidence pending"}</strong><small>{guardianCase.evidence.relationshipFile ? "Encrypted · Malware scan passed · 1.8 MB" : "Complete the guardian journey to attach evidence"}</small></div>{guardianCase.evidence.relationshipFile && <button>View</button>}</div>
        </section>
        <section className="review-detail-card">
          <div className="card-heading"><div><span className="eyebrow">Decision support</span><h3>Automated checks</h3></div><span className="risk-score">Low risk</span></div>
          <div className="automated-checks"><CheckRow title="Guardian is an adult" helper="Age assertion and credential match" passed /><CheckRow title="Contact channel verified" helper="OTP completed on invited mobile" passed /><CheckRow title="Guardian authority evidence" helper={guardianCase.evidence.relationshipFile ? "Document supplied for review" : "Document has not been supplied"} passed={Boolean(guardianCase.evidence.relationshipFile)} /><CheckRow title="Consent is purpose-specific" helper="Required and optional choices recorded separately" passed={guardianCase.status !== "draft"} /></div>
          <div className="consent-chips">{guardianCase.purposes.map((purpose) => <span key={purpose.id} className={purpose.granted ? "granted" : "declined"}>{purpose.granted ? <Check size={12} /> : <X size={12} />}{purpose.title}</span>)}</div>
        </section>
      </div>
      <div className="decision-bar"><div><ShieldCheck size={20} /><span><strong>Record reviewer decision</strong><small>Every action is timestamped and added to the immutable audit trail.</small></span></div><div>{ready ? <><button className="danger-button" onClick={() => setDecision("reject")}>Reject</button><button className="secondary-button" onClick={() => setDecision("request")}>Request information</button><button className="primary-button" onClick={() => setDecision("approve")}><Check size={16} /> Approve consent</button></> : <button className="secondary-button" onClick={goToStatus}>View current status <ArrowRight size={16} /></button>}</div></div>
    </main>
  );
}

function DecisionDialog({ action, guardianCase, onClose, onConfirm }: { action: "approve" | "request" | "reject"; guardianCase: GuardianCase; onClose: () => void; onConfirm: (status: CaseStatus, note: string) => void }) {
  const [note, setNote] = useState(action === "approve" ? "Evidence and consent record meet the verification requirements." : action === "request" ? "Please provide a clearer relationship document showing both names." : "The submitted evidence does not establish lawful guardian authority.");
  const config = {
    approve: { title: "Approve guardian consent?", body: "This will activate the minor's account for the granted purposes.", status: "approved" as CaseStatus, button: "Approve consent", icon: <CheckCircle2 size={24} /> },
    request: { title: "Request more information?", body: "The account remains locked until the guardian resubmits and review is completed.", status: "information_requested" as CaseStatus, button: "Send request", icon: <AlertCircle size={24} /> },
    reject: { title: "Reject this consent request?", body: "This closes the case and the minor's account will not be activated.", status: "rejected" as CaseStatus, button: "Reject request", icon: <XCircle size={24} /> },
  }[action];
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><section className={`decision-dialog ${action}`} role="dialog" aria-modal="true" aria-labelledby="decision-title" onMouseDown={(e) => e.stopPropagation()}><button className="dialog-close" onClick={onClose} aria-label="Close dialog"><X size={18} /></button><span className="dialog-icon">{config.icon}</span><h2 id="decision-title">{config.title}</h2><p>{config.body}</p><div className="dialog-case"><span>{guardianCase.id}</span><strong>{guardianCase.minor.fullName}</strong><small>Guardian: {guardianCase.guardian.fullName}</small></div><Field label={action === "approve" ? "Reviewer note" : "Reason shared with guardian"}><textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} /></Field><div className="dialog-actions"><button className="secondary-button" onClick={onClose}>Cancel</button><button className={action === "reject" ? "danger-button" : "primary-button"} disabled={note.trim().length < 10} onClick={() => onConfirm(config.status, note)}>{config.button}</button></div></section></div>;
}

function ValidationRules() {
  const rules = [
    ["Minor registration", "Date of birth", "Required, valid past date, calculated age below configured threshold", "Block progression and show inline error"],
    ["Guardian invitation", "Email and mobile", "Valid email; international phone pattern; contact must be confirmed", "Do not create invitation"],
    ["Guardian verification", "OTP", "Exactly 6 digits; single use; expires after 10 minutes; retry limit", "Lock after repeated failure and reissue link"],
    ["Adult verification", "Identity method", "At least one approved method and positive adult-age assertion", "Account remains inactive"],
    ["Evidence", "File upload", "PDF/JPG/PNG; maximum 5 MB; malware scan; encrypted storage", "Reject file and preserve form state"],
    ["Consent", "Purpose choices", "Required service purpose accepted; optional purposes independently selectable", "Explain service impact without bundling optional consent"],
    ["Reviewer decision", "Reason and authority", "Authorized reviewer; reason required for request/rejection; timestamped", "No state transition; audit attempt"],
  ];
  return <main className="reference-page"><div className="page-heading"><div><span className="eyebrow">Implementation reference</span><h1>Validation and policy rules</h1><p>Client-side guidance must be repeated server-side before any state transition.</p></div><span className="reference-pill"><ShieldCheck size={16} /> DPDP child-consent control set</span></div><div className="rules-table"><div className="rules-row rules-head"><span>Stage</span><span>Field or control</span><span>Rule</span><span>Failure behaviour</span></div>{rules.map((rule) => <div className="rules-row" key={rule[0] + rule[1]}>{rule.map((cell, index) => <span key={cell} data-label={["Stage", "Field", "Rule", "Failure"][index]}>{cell}</span>)}</div>)}</div><section className="principles-grid"><Principle icon={<LockKeyhole />} title="Data minimisation" copy="Collect only the evidence needed to establish adulthood, identity, and guardian authority." /><Principle icon={<Fingerprint />} title="Verifiability" copy="Bind the adult credential, relationship evidence, selected purposes, notice version, and timestamp." /><Principle icon={<RefreshCcw />} title="Withdrawal ready" copy="Issue a consent receipt and provide a mechanism to withdraw optional purposes with comparable ease." /></section></main>;
}

function ArchitectureView() {
  return <main className="reference-page"><div className="page-heading"><div><span className="eyebrow">Solution blueprint</span><h1>Application architecture</h1><p>A modular Next.js design with replaceable identity, evidence, messaging, and audit providers.</p></div><span className="reference-pill"><Network size={16} /> App Router · TypeScript</span></div><section className="architecture-board"><ArchitectureLayer number="01" title="Experience layer" helper="Next.js App Router" items={["Minor registration", "Guardian portal", "Review desk", "Status & receipt"]} tone="blue" /><span className="layer-arrow"><ArrowRight /></span><ArchitectureLayer number="02" title="Application layer" helper="Server Actions / Route Handlers" items={["Consent state machine", "Zod validation", "Policy engine", "RBAC"]} tone="purple" /><span className="layer-arrow"><ArrowRight /></span><ArchitectureLayer number="03" title="Domain services" helper="Provider adapters" items={["Identity verification", "Evidence scanning", "Notification", "Receipt signing"]} tone="green" /><span className="layer-arrow"><ArrowRight /></span><ArchitectureLayer number="04" title="Data & audit" helper="Encrypted persistence" items={["PostgreSQL", "Object storage", "Immutable audit log", "Retention jobs"]} tone="amber" /></section><div className="integration-grid"><Integration icon={<Fingerprint />} title="Identity provider" text="Digital Locker or KYC service through a server-side adapter." /><Integration icon={<FileCheck2 />} title="Evidence vault" text="Private object storage, malware scan, encryption, and short-lived URLs." /><Integration icon={<Mail />} title="Notification service" text="Single-use guardian links, OTP delivery, reminders, and decisions." /><Integration icon={<ShieldCheck />} title="Audit service" text="Append-only events for notice, consent, review, withdrawal, and deletion." /></div><div className="security-flow"><span><LockKeyhole size={20} /></span><div><strong>Trust boundary</strong><p>The browser never calls identity or storage providers with privileged credentials. Mutations pass through authenticated server endpoints, policy checks, and audit recording.</p></div></div></main>;
}

function ArchitectureLayer({ number, title, helper, items, tone }: { number: string; title: string; helper: string; items: string[]; tone: string }) {
  return <div className={`architecture-layer ${tone}`}><span className="layer-number">{number}</span><h3>{title}</h3><p>{helper}</p><ul>{items.map((item) => <li key={item}><Check size={13} />{item}</li>)}</ul></div>;
}

function Integration({ icon, title, text }: { icon: ReactNode; title: string; text: string }) { return <div className="integration-card"><span>{icon}</span><div><strong>{title}</strong><p>{text}</p></div></div>; }
function Principle({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) { return <div className="principle-card"><span>{icon}</span><h3>{title}</h3><p>{copy}</p></div>; }
function CheckRow({ title, helper, passed }: { title: string; helper: string; passed: boolean }) { return <div className={`check-item ${passed ? "passed" : "pending"}`}><span>{passed ? <Check size={14} /> : <Clock3 size={14} />}</span><div><strong>{title}</strong><small>{helper}</small></div></div>; }
function Detail({ label, value }: { label: string; value: string }) { return <div><dt>{label}</dt><dd>{value}</dd></div>; }
function Metric({ icon, label, value, tone }: { icon: ReactNode; label: string; value: string; tone: string }) { return <div className="metric-card"><span className={`metric-icon ${tone}`}>{icon}</span><div><strong>{value}</strong><small>{label}</small></div></div>; }
function SummaryItem({ label, value, helper }: { label: string; value: string; helper: string }) { return <div className="summary-item"><small>{label}</small><strong>{value}</strong><span>{helper}</span></div>; }

function StatusBadge({ status }: { status: CaseStatus }) {
  const icon = status === "approved" ? <Check size={12} /> : status === "rejected" ? <X size={12} /> : status === "information_requested" ? <AlertCircle size={12} /> : <Clock3 size={12} />;
  return <span className={`status-badge ${status}`}>{icon}{statusLabels[status]}</span>;
}

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return <label className={`field ${error ? "has-error" : ""}`}><span className="field-label">{label}</span>{children}{error ? <span className="field-error"><AlertCircle size={13} />{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}</label>;
}

function FormActions({ children }: { children: ReactNode }) { return <div className="form-actions">{children}</div>; }
