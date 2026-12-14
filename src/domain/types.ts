/**
 * Domain model for the Self Diagnostics Tool.
 *
 * These types are the contract between the UI and every backend adapter
 * (mock today; router/CPE platforms, OSS/BSS, billing and CRM later).
 * UI components only ever see these types, never raw API payloads.
 */

export type Locale = 'en' | 'ar';

/** Text that exists in every supported language. */
export type LocalizedText = Record<Locale, string>;

export type ServiceType = 'gsm' | 'fiber' | 'mobile';

export interface ServiceOption {
  id: ServiceType;
  title: LocalizedText;
  detail: LocalizedText;
  icon: IconName;
}

export interface IssueCategory {
  id: string;
  service: ServiceType;
  title: LocalizedText;
  icon: IconName;
}

export interface Issue {
  id: string;
  service: ServiceType;
  categoryId: string;
  /** Optional sub-heading used to group issues (e.g. "Can't make calls"). */
  group?: LocalizedText;
  title: LocalizedText;
  detail: LocalizedText;
  icon: IconName;
  /** True when the issue is about speed, so the scan shows a speed test. */
  measuresSpeed?: boolean;
}

/** One guided instruction inside a check's "More details" screen. */
export interface GuideStep {
  text: LocalizedText;
  /** Optional photo for this instruction. */
  image?: string;
  imageAlt?: LocalizedText;
}

export interface CheckStep {
  id: string;
  title: LocalizedText;
  /** One short line shown on the checks list. Falls back to `detail`. */
  summary?: LocalizedText;
  /** Fuller explanation, shown on the "More details" screen. */
  detail: LocalizedText;
  /** Guided step-by-step instructions for the "More details" screen. */
  guide?: GuideStep[];
  /** Main photo for the check (shown in "More details", never on the list). */
  image?: string;
  imageAlt?: LocalizedText;
  /** How-to clip; falls back to the step photo when absent. */
  videoUrl?: string;
  /** Rough time the check takes, in minutes. */
  minutes?: number;
}

/** Icons are referenced by name so content can come from an API. */
export type IconName =
  | 'gsm'
  | 'fiber'
  | 'mobile'
  | 'phone'
  | 'globe'
  | 'roaming'
  | 'wifi'
  | 'signal'
  | 'sim'
  | 'message'
  | 'router'
  | 'cable'
  | 'devices'
  | 'speed'
  | 'drop'
  | 'lights'
  | 'no-internet';

/** Everything the user chose, sent to the diagnostics backend. */
export interface DiagnosticRequest {
  service: ServiceType;
  categoryId: string;
  issueId: string;
  completedStepIds: string[];
  evidenceIds: string[];
  locale: Locale;
  /** Customer / line identifier, when the host app knows it. */
  subscriberId?: string;
}

export type ScanCheckId =
  | 'known-outage'
  | 'account-status'
  | 'network-registration'
  | 'line-signal'
  | 'connection-stability'
  | 'device-status';

export interface CheckResult {
  id: ScanCheckId;
  /** clear: nothing wrong found; issue: this check found the cause. */
  outcome: 'clear' | 'issue';
}

export interface SpeedSample {
  downloadMbps: number;
  uploadMbps: number;
  latencyMs: number;
  /** True when the numbers were really measured, false for illustrations. */
  measured: boolean;
}

/** Streamed while a diagnostic runs. */
export type ScanEvent =
  | { type: 'progress'; percent: number; check: ScanCheckId }
  | { type: 'speed'; sample: SpeedSample }
  | { type: 'complete'; result: DiagnosticResult };

export type ResultKind =
  /** Customer has unpaid invoices that block the service. */
  | 'billing'
  /** Provider-side fault was detected. */
  | 'network-issue'
  /** No provider fault; issue is likely on the customer's side. */
  | 'no-issue';

export type FollowUpAction = 'pay-invoice' | 'view-invoices' | 'site-visit' | 'contact' | 'finish';

export interface DiagnosticResult {
  id: string;
  kind: ResultKind;
  service: ServiceType;
  issueId: string;
  kicker: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  /** Ticket / fault reference for provider-side issues. */
  reference?: string;
  billing?: { pendingInvoices: number; amountDue: Money };
  speed?: SpeedSample;
  /** What each check found, in the order they ran. Optional: the result card hides the list without it. */
  checks?: CheckResult[];
  /** When the review finished (ISO 8601). */
  completedAt?: string;
  actions: FollowUpAction[];
  completedChecks: number;
  totalChecks: number;
}

export interface Money {
  amount: number;
  currency: 'JOD';
}

export interface Invoice {
  id: string;
  title: LocalizedText;
  period: LocalizedText;
  dueDate: string; // ISO date
  amount: Money;
  status: 'past-due' | 'due' | 'paid';
}

export type PaymentMethod = 'card' | 'wallet';

export interface PaymentRequest {
  invoiceIds: string[];
  method: PaymentMethod;
  amount: Money;
}

export interface PaymentReceipt {
  id: string;
  status: 'succeeded' | 'pending' | 'failed';
  amount: Money;
  /** Hosted payment page, when the gateway needs a redirect. */
  redirectUrl?: string;
}

export type SupportChannel = 'chat' | 'call' | 'branches' | 'visit';

export interface SupportRequest {
  channel: SupportChannel;
  service: ServiceType;
  issueId?: string;
  resultReference?: string;
}

export interface SupportTicket {
  id: string;
  channel: SupportChannel;
  /** Deep link or phone number the UI can open. */
  url?: string;
}

export interface EvidenceUpload {
  id: string;
  stepId: string;
  fileName: string;
  /** Whether the file left the device. Mock keeps it local. */
  uploaded: boolean;
}

/** Live router / CPE information for fiber customers. */
export interface RouterStatus {
  online: boolean;
  opticalSignalDbm?: number;
  connectedDevices?: number;
  lights: { power: 'on' | 'off'; internet: 'on' | 'off' | 'red' | 'blinking' };
  firmware?: string;
}
