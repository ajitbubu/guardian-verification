import { z } from "zod";

export type CaseStatus =
  | "draft"
  | "invitation_sent"
  | "identity_verified"
  | "pending_review"
  | "information_requested"
  | "approved"
  | "rejected";

export type VerificationMethod = "digilocker" | "account" | "document";

export type ConsentPurpose = {
  id: string;
  title: string;
  description: string;
  required: boolean;
  granted: boolean;
};

export type GuardianCase = {
  id: string;
  createdAt: string;
  minor: {
    fullName: string;
    dateOfBirth: string;
    email: string;
    service: string;
  };
  guardian: {
    fullName: string;
    relationship: string;
    email: string;
    phone: string;
  };
  verificationMethod: VerificationMethod;
  evidence: {
    identityFile: string;
    relationshipFile: string;
  };
  purposes: ConsentPurpose[];
  status: CaseStatus;
  reviewNote: string;
};

export const minorSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the minor's full name."),
  dateOfBirth: z
    .string()
    .min(1, "Date of birth is required.")
    .refine((value) => !Number.isNaN(new Date(value).getTime()), "Enter a valid date.")
    .refine((value) => new Date(value) <= new Date(), "Date of birth cannot be in the future.")
    .refine((value) => getAge(value) < 18, "This guardian journey is only for users under 18."),
  email: z.string().trim().email("Enter a valid email address."),
  service: z.string().trim().min(2, "Select the service being requested."),
});

export const guardianSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the guardian's full name."),
  relationship: z.string().min(1, "Select the relationship."),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9\s-]{8,14}$/, "Enter a valid mobile number."),
});

export const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit OTP.");

export function getAge(dateOfBirth: string, now = new Date()) {
  const birthDate = new Date(`${dateOfBirth}T00:00:00`);
  let age = now.getFullYear() - birthDate.getFullYear();
  const monthDifference = now.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && now.getDate() < birthDate.getDate())
  ) {
    age -= 1;
  }

  return age;
}

export function getZodErrors(error: z.ZodError) {
  return Object.fromEntries(
    error.issues.map((issue) => [String(issue.path[0]), issue.message]),
  );
}

export const initialPurposes: ConsentPurpose[] = [
  {
    id: "account",
    title: "Create and secure the minor's account",
    description: "Use identity and contact details to provide the requested service.",
    required: true,
    granted: true,
  },
  {
    id: "personalisation",
    title: "Personalise the learning experience",
    description: "Use activity and preferences to tailor recommendations.",
    required: false,
    granted: false,
  },
  {
    id: "updates",
    title: "Guardian progress updates",
    description: "Send the guardian periodic service and progress notifications.",
    required: false,
    granted: true,
  },
];

export const initialCase: GuardianCase = {
  id: "GC-2048",
  createdAt: "20 Jul 2026, 7:42 PM ET",
  minor: {
    fullName: "Aarav Mehta",
    dateOfBirth: "2012-04-16",
    email: "aarav@example.com",
    service: "Learning Hub",
  },
  guardian: {
    fullName: "Priya Mehta",
    relationship: "Mother",
    email: "priya@example.com",
    phone: "+91 98765 43210",
  },
  verificationMethod: "digilocker",
  evidence: {
    identityFile: "",
    relationshipFile: "",
  },
  purposes: initialPurposes,
  status: "draft",
  reviewNote: "",
};

export const statusLabels: Record<CaseStatus, string> = {
  draft: "Draft",
  invitation_sent: "Guardian invited",
  identity_verified: "Identity verified",
  pending_review: "Pending review",
  information_requested: "Information requested",
  approved: "Approved",
  rejected: "Rejected",
};
