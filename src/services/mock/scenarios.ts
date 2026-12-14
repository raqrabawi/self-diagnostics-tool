/**
 * Sample outcomes used by the mock DiagnosticsService. They mirror the
 * result screens in Figma. A real backend decides the outcome itself.
 */
import type { DiagnosticResult, Issue, LocalizedText, ResultKind, ScanCheckId, ServiceType } from '@/domain/types';

export interface Scenario {
  kind: ResultKind;
  kicker: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  referencePrefix?: string;
  actions: DiagnosticResult['actions'];
  /** Which checks the scan cycles through. */
  checks: ScanCheckId[];
  /** The check that found the cause, if any. */
  flagged?: ScanCheckId;
}

const working = { en: 'Our service is working normally', ar: 'الشبكة تعمل بشكل طبيعي' };
const noIssues = { en: 'No issues found with our service', ar: 'لم نرصد مشكلة من جهة الشبكة' };
const networkIssue = { en: 'A network issue was detected', ar: 'رُصدت مشكلة في الشبكة' };

const billing: Scenario = {
  kind: 'billing',
  kicker: { en: 'Pending invoices found', ar: 'هناك فواتير مستحقة' },
  title: { en: 'Pay the overdue balance to restore your GSM service.', ar: 'سدّد المبلغ المستحق لإعادة تفعيل خط الموبايل.' },
  description: { en: '', ar: '' },
  actions: ['pay-invoice', 'view-invoices', 'finish'],
  checks: ['account-status', 'known-outage'],
  flagged: 'account-status',
};

const gsmNetwork: Scenario = {
  kind: 'network-issue',
  kicker: { en: 'A GSM service issue was found', ar: 'رُصدت مشكلة في خدمة المكالمات أو الرسائل' },
  title: networkIssue,
  description: {
    en: 'The call or messaging service needs a provider-side check. Contact us for help.',
    ar: 'تحتاج المشكلة إلى فحص من جهة الشبكة. تواصل معنا للمساعدة.',
  },
  referencePrefix: 'GSM',
  actions: ['contact', 'finish'],
  checks: ['known-outage', 'network-registration'],
  flagged: 'network-registration',
};

const gsmDevice: Scenario = {
  kind: 'no-issue',
  kicker: working,
  title: noIssues,
  description: {
    en: 'No GSM network fault is shown. Phone settings or the active SIM may be causing the problem. Check that Airplane mode is off, the right SIM is selected, and restart the phone.',
    ar: 'لا يظهر عطل في شبكة الموبايل. قد تكون المشكلة في إعدادات الهاتف أو الشريحة المفعّلة. تأكد من إيقاف وضع الطيران واختيار الشريحة الصحيحة، ثم أعد تشغيل الهاتف.',
  },
  actions: ['finish'],
  checks: ['known-outage', 'network-registration'],
};

const fiberLine: Scenario = {
  kind: 'network-issue',
  kicker: { en: 'A fiber line issue was found', ar: 'رُصدت مشكلة في خط الفايبر' },
  title: networkIssue,
  description: {
    en: 'The fiber connection needs a provider-side check. We’ll investigate and share this reference with support.',
    ar: 'يحتاج خط الفايبر إلى فحص فني من الشركة. سنتابع المشكلة ونزوّد فريق الدعم بهذا الرقم المرجعي.',
  },
  referencePrefix: 'FBR',
  actions: ['site-visit', 'contact', 'finish'],
  checks: ['known-outage', 'line-signal', 'device-status'],
  flagged: 'line-signal',
};

const fiberRouterSide: Scenario = {
  kind: 'no-issue',
  kicker: working,
  title: noIssues,
  description: {
    en: 'No provider-side fiber fault is shown. Many connected devices, heat, or router placement may be affecting Wi-Fi. Keep the router ventilated and in an open, central spot.',
    ar: 'لا يظهر عطل من جهة مزوّد الخدمة في خط الفايبر. قد يؤثر عدد الأجهزة أو ارتفاع حرارة الراوتر أو مكانه على الواي فاي. اتركه جيد التهوية وفي مكان مفتوح بوسط المنزل.',
  },
  actions: ['site-visit', 'finish'],
  checks: ['connection-stability', 'device-status'],
};

const mobileNetwork: Scenario = {
  kind: 'network-issue',
  kicker: { en: 'A mobile network issue was found', ar: 'رُصدت مشكلة في شبكة الموبايل' },
  title: networkIssue,
  description: {
    en: 'A mobile service issue needs a provider-side check. We’ll investigate and contact you soon.',
    ar: 'تحتاج خدمة الموبايل إلى فحص من جهة الشبكة. سنتابع المشكلة ونتواصل معك قريباً.',
  },
  referencePrefix: 'MOB',
  actions: ['contact', 'finish'],
  checks: ['known-outage', 'network-registration'],
  flagged: 'network-registration',
};

const mobileLocation: Scenario = {
  kind: 'no-issue',
  kicker: working,
  title: noIssues,
  description: {
    en: 'No area network issue is shown. Apartment floors, thick walls, and room location can weaken 5G. Try near a window or outdoors.',
    ar: 'لا تظهر مشكلة في الشبكة. قد يضعف الطابق أو سُمك الجدران أو موقع الغرفة إشارة 5G. جرّب استخدام الهاتف قرب نافذة أو في الخارج.',
  },
  actions: ['finish'],
  checks: ['known-outage', 'connection-stability'],
};

const mobileDevice: Scenario = {
  kind: 'no-issue',
  kicker: working,
  title: noIssues,
  description: {
    en: 'No mobile network fault is shown. Check the active SIM, mobile data, and roaming settings on your phone.',
    ar: 'لا يظهر عطل في شبكة الموبايل. تحقق من الشريحة المفعّلة وبيانات الموبايل وإعداد التجوال.',
  },
  actions: ['finish'],
  checks: ['known-outage', 'network-registration'],
};

/** Issue → sample outcome, matching the Figma result screens. */
const byIssue: Record<string, Scenario> = {
  'gsm-call-out-local': billing,
  'gsm-call-out-intl': gsmNetwork,
  'gsm-no-service': gsmDevice,
  'fiber-no-internet': fiberLine,
  'fiber-slow': fiberRouterSide,
  'fiber-wifi-slow': fiberRouterSide,
  'mobile-no-internet': mobileNetwork,
  'mobile-slow': mobileLocation,
  'mobile-sim-settings': mobileDevice,
};

const fallback: Record<ServiceType, Scenario> = {
  gsm: gsmDevice,
  fiber: fiberRouterSide,
  mobile: mobileDevice,
};

export function scenarioFor(issue: Pick<Issue, 'id' | 'service'>): Scenario {
  return byIssue[issue.id] ?? fallback[issue.service];
}
