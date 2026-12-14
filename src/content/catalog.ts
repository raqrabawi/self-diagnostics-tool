/**
 * Seed catalog taken from the Figma screens (English and Arabic pages).
 * The mock CatalogService serves this; a real CMS/API can replace it.
 */
import type { CheckStep, Issue, IssueCategory, ServiceOption, ServiceType } from '@/domain/types';

/** Resolves a step photo in public/media, wherever the app is hosted. */
const media = (file: string) => `${import.meta.env.BASE_URL}media/${file}`;

export const services: ServiceOption[] = [
  {
    id: 'gsm',
    icon: 'gsm',
    title: { en: 'GSM', ar: 'الموبايل' },
    detail: { en: 'Calls, messages and GSM services', ar: 'المكالمات والرسائل وخدمات الموبايل' },
  },
  {
    id: 'fiber',
    icon: 'fiber',
    title: { en: 'Fiber', ar: 'الفايبر' },
    detail: { en: 'Home fiber internet', ar: 'إنترنت الفايبر المنزلي' },
  },
  {
    id: 'mobile',
    icon: 'mobile',
    title: { en: '5G / 4G', ar: 'إنترنت الموبايل 5G / 4G' },
    detail: { en: 'Mobile internet on your phone', ar: 'إنترنت الموبايل على هاتفك' },
  },
];

export const categories: IssueCategory[] = [
  { id: 'gsm-calls', service: 'gsm', icon: 'phone', title: { en: 'Calls', ar: 'المكالمات' } },
  { id: 'gsm-data', service: 'gsm', icon: 'wifi', title: { en: 'Mobile data', ar: 'إنترنت الموبايل' } },
  { id: 'gsm-signal', service: 'gsm', icon: 'signal', title: { en: 'Signal & SIM', ar: 'إشارة الشبكة والشريحة' } },
  { id: 'gsm-sms', service: 'gsm', icon: 'message', title: { en: 'SMS', ar: 'الرسائل النصية' } },
  { id: 'fiber-internet', service: 'fiber', icon: 'globe', title: { en: 'Internet connection', ar: 'اتصال الفايبر' } },
  { id: 'fiber-wifi', service: 'fiber', icon: 'wifi', title: { en: 'Wi-Fi or device', ar: 'الواي فاي أو الجهاز' } },
  { id: 'fiber-router', service: 'fiber', icon: 'router', title: { en: 'Router, modem & cable', ar: 'الراوتر والمودم والكابل' } },
  { id: 'mobile-internet', service: 'mobile', icon: 'globe', title: { en: 'Mobile internet', ar: 'إنترنت الموبايل' } },
  { id: 'mobile-signal', service: 'mobile', icon: 'signal', title: { en: 'Signal & SIM', ar: 'إشارة الشبكة والشريحة' } },
  { id: 'mobile-roaming', service: 'mobile', icon: 'roaming', title: { en: 'Roaming', ar: 'التجوال' } },
];

const makeCalls = { en: 'Can’t Make Calls', ar: 'لا أستطيع إجراء المكالمات' };
const receiveCalls = { en: 'Can’t Receive Calls', ar: 'لا أستطيع استقبال المكالمات' };
const sendSms = { en: 'Can’t Send SMS', ar: 'لا أستطيع إرسال الرسائل النصية' };
const receiveSms = { en: 'Can’t Receive SMS', ar: 'لا أستطيع استقبال الرسائل النصية' };

export const issues: Issue[] = [
  // GSM · Calls
  { id: 'gsm-call-out-local', service: 'gsm', categoryId: 'gsm-calls', group: makeCalls, icon: 'phone',
    title: { en: 'Can’t make local calls', ar: 'لا أستطيع إجراء مكالمات داخل الأردن' },
    detail: { en: 'Calls within your country', ar: 'مكالمات داخل الأردن' } },
  { id: 'gsm-call-out-intl', service: 'gsm', categoryId: 'gsm-calls', group: makeCalls, icon: 'globe',
    title: { en: 'Can’t make international calls', ar: 'لا أستطيع إجراء مكالمات دولية' },
    detail: { en: 'Calls to another country', ar: 'مكالمات إلى خارج الأردن' } },
  { id: 'gsm-call-out-roaming', service: 'gsm', categoryId: 'gsm-calls', group: makeCalls, icon: 'roaming',
    title: { en: 'Can’t make calls while roaming', ar: 'لا أستطيع إجراء مكالمات أثناء التجوال' },
    detail: { en: 'Calls while outside your home network', ar: 'مكالمات أثناء التجوال خارج الأردن' } },
  { id: 'gsm-call-in-local', service: 'gsm', categoryId: 'gsm-calls', group: receiveCalls, icon: 'phone',
    title: { en: 'Can’t receive local calls', ar: 'لا أستطيع استقبال مكالمات داخل الأردن' },
    detail: { en: 'Calls from within your country', ar: 'مكالمات واردة من داخل الأردن' } },
  { id: 'gsm-call-in-intl', service: 'gsm', categoryId: 'gsm-calls', group: receiveCalls, icon: 'globe',
    title: { en: 'Can’t receive international calls', ar: 'لا أستطيع استقبال مكالمات دولية' },
    detail: { en: 'Calls from another country', ar: 'مكالمات واردة من خارج الأردن' } },
  { id: 'gsm-call-in-roaming', service: 'gsm', categoryId: 'gsm-calls', group: receiveCalls, icon: 'roaming',
    title: { en: 'Can’t receive calls while roaming', ar: 'لا أستطيع استقبال مكالمات أثناء التجوال' },
    detail: { en: 'Calls while outside your home network', ar: 'مكالمات أثناء التجوال خارج الأردن' } },
  // GSM · Mobile data
  { id: 'gsm-data-local', service: 'gsm', categoryId: 'gsm-data', icon: 'globe',
    title: { en: 'Can’t use Internet locally', ar: 'لا أستطيع استخدام الإنترنت داخل الأردن' },
    detail: { en: 'Mobile internet in your home country', ar: 'إنترنت الموبايل داخل الأردن' } },
  { id: 'gsm-data-roaming', service: 'gsm', categoryId: 'gsm-data', icon: 'roaming',
    title: { en: 'Can’t use Internet while roaming', ar: 'لا أستطيع استخدام الإنترنت أثناء التجوال' },
    detail: { en: 'Mobile internet outside your home network', ar: 'إنترنت الموبايل أثناء التجوال خارج الأردن' } },
  // GSM · Signal & SIM
  { id: 'gsm-weak-signal', service: 'gsm', categoryId: 'gsm-signal', icon: 'signal',
    title: { en: 'Weak signal', ar: 'إشارة الشبكة ضعيفة' },
    detail: { en: 'Calls, messages, or mobile data work unreliably', ar: 'المكالمات أو الرسائل أو إنترنت الموبايل لا تعمل باستقرار' } },
  { id: 'gsm-no-service', service: 'gsm', categoryId: 'gsm-signal', icon: 'no-internet',
    title: { en: 'No service or signal', ar: 'لا توجد خدمة أو إشارة' },
    detail: { en: 'Your phone shows no mobile connection', ar: 'لا يظهر اتصال بالشبكة على هاتفك' } },
  { id: 'gsm-sim-settings', service: 'gsm', categoryId: 'gsm-signal', icon: 'sim',
    title: { en: 'SIM or service settings', ar: 'إعدادات الشريحة أو الخدمة' },
    detail: { en: 'Your SIM or selected service may need checking', ar: 'قد تحتاج الشريحة أو الخدمة المختارة إلى التحقق' } },
  // GSM · SMS
  { id: 'gsm-sms-out-local', service: 'gsm', categoryId: 'gsm-sms', group: sendSms, icon: 'message',
    title: { en: 'Can’t send SMS locally', ar: 'لا أستطيع إرسال رسائل نصية داخل الأردن' },
    detail: { en: 'Text messages within your country', ar: 'رسائل نصية داخل الأردن' } },
  { id: 'gsm-sms-out-intl', service: 'gsm', categoryId: 'gsm-sms', group: sendSms, icon: 'globe',
    title: { en: 'Can’t send SMS internationally', ar: 'لا أستطيع إرسال رسائل نصية إلى الخارج' },
    detail: { en: 'Text messages to another country', ar: 'رسائل نصية إلى خارج الأردن' } },
  { id: 'gsm-sms-out-roaming', service: 'gsm', categoryId: 'gsm-sms', group: sendSms, icon: 'roaming',
    title: { en: 'Can’t send SMS while roaming', ar: 'لا أستطيع إرسال رسائل نصية أثناء التجوال' },
    detail: { en: 'Text messages outside your home network', ar: 'رسائل نصية أثناء التجوال خارج الأردن' } },
  { id: 'gsm-sms-in-local', service: 'gsm', categoryId: 'gsm-sms', group: receiveSms, icon: 'message',
    title: { en: 'Can’t receive SMS locally', ar: 'لا أستطيع استقبال رسائل نصية داخل الأردن' },
    detail: { en: 'Text messages from within your country', ar: 'رسائل نصية واردة من داخل الأردن' } },
  { id: 'gsm-sms-in-intl', service: 'gsm', categoryId: 'gsm-sms', group: receiveSms, icon: 'globe',
    title: { en: 'Can’t receive SMS internationally', ar: 'لا أستطيع استقبال رسائل نصية من الخارج' },
    detail: { en: 'Text messages from another country', ar: 'رسائل نصية واردة من خارج الأردن' } },
  { id: 'gsm-sms-in-roaming', service: 'gsm', categoryId: 'gsm-sms', group: receiveSms, icon: 'roaming',
    title: { en: 'Can’t receive SMS while roaming', ar: 'لا أستطيع استقبال رسائل نصية أثناء التجوال' },
    detail: { en: 'Text messages outside your home network', ar: 'رسائل نصية أثناء التجوال خارج الأردن' } },
  // Fiber · Internet connection
  { id: 'fiber-no-internet', service: 'fiber', categoryId: 'fiber-internet', icon: 'no-internet',
    title: { en: 'No internet connection', ar: 'لا يوجد اتصال بالإنترنت' },
    detail: { en: 'No device can get online', ar: 'لا يستطيع أي جهاز الاتصال بالإنترنت' } },
  { id: 'fiber-slow', service: 'fiber', categoryId: 'fiber-internet', icon: 'speed', measuresSpeed: true,
    title: { en: 'Slow internet', ar: 'إنترنت الفايبر بطيء' },
    detail: { en: 'Pages or videos take a long time to load', ar: 'تستغرق الصفحات أو مقاطع الفيديو وقتاً طويلاً للتحميل' } },
  { id: 'fiber-dropping', service: 'fiber', categoryId: 'fiber-internet', icon: 'drop',
    title: { en: 'Connection keeps dropping', ar: 'الاتصال ينقطع باستمرار' },
    detail: { en: 'The connection stops and returns', ar: 'يتوقف الاتصال ثم يعود' } },
  // Fiber · Wi-Fi or device
  { id: 'fiber-wifi-slow', service: 'fiber', categoryId: 'fiber-wifi', icon: 'wifi', measuresSpeed: true,
    title: { en: 'Wi-Fi is slow or unavailable', ar: 'الواي فاي بطيء أو لا يعمل' },
    detail: { en: 'The router may work while Wi-Fi has trouble', ar: 'قد يعمل الراوتر بينما توجد مشكلة في الواي فاي' } },
  { id: 'fiber-one-device', service: 'fiber', categoryId: 'fiber-wifi', icon: 'devices',
    title: { en: 'Only one device has trouble', ar: 'المشكلة في جهاز واحد فقط' },
    detail: { en: 'Other devices may still connect', ar: 'قد تستمر الأجهزة الأخرى بالاتصال' } },
  { id: 'fiber-wired-compare', service: 'fiber', categoryId: 'fiber-wifi', icon: 'cable',
    title: { en: 'Compare Wi-Fi and wired service', ar: 'قارن بين الواي فاي والاتصال السلكي' },
    detail: { en: 'Check an already-connected wired device if available', ar: 'تحقق من جهاز موصول بسلك مسبقاً إن توفر' } },
  // Fiber · Router, modem & cable
  { id: 'fiber-router-lights', service: 'fiber', categoryId: 'fiber-router', icon: 'lights',
    title: { en: 'Router lights look unusual', ar: 'لمبات الراوتر غير معتادة' },
    detail: { en: 'A light is off, red, or blinking unexpectedly', ar: 'إحدى لمبات الراوتر مطفأة أو حمراء أو تومض بشكل غير معتاد' } },
  { id: 'fiber-cable-check', service: 'fiber', categoryId: 'fiber-router', icon: 'cable',
    title: { en: 'Check visible cable or connections', ar: 'تحقق من الكابل والتوصيلات الظاهرة' },
    detail: { en: 'Look only for loose plugs, visible damage, or tight bends', ar: 'ابحث فقط عن قابس مرتخٍ أو تلف ظاهر أو انحناء شديد في الكابل' } },
  // 5G / 4G · Mobile internet
  { id: 'mobile-no-internet', service: 'mobile', categoryId: 'mobile-internet', icon: 'no-internet',
    title: { en: 'No mobile internet', ar: 'لا يعمل إنترنت الموبايل' },
    detail: { en: 'Mobile data will not connect', ar: 'بيانات الموبايل لا تتصل بالشبكة' } },
  { id: 'mobile-slow', service: 'mobile', categoryId: 'mobile-internet', icon: 'speed', measuresSpeed: true,
    title: { en: 'Slow mobile internet', ar: 'إنترنت الموبايل بطيء' },
    detail: { en: 'Websites or videos load slowly', ar: 'تستغرق المواقع أو مقاطع الفيديو وقتاً طويلاً للتحميل' } },
  { id: 'mobile-dropping', service: 'mobile', categoryId: 'mobile-internet', icon: 'drop',
    title: { en: 'Mobile internet keeps dropping', ar: 'إنترنت الموبايل ينقطع باستمرار' },
    detail: { en: 'Your connection stops and returns', ar: 'ينقطع الاتصال ثم يعود' } },
  // 5G / 4G · Signal & SIM
  { id: 'mobile-weak-signal', service: 'mobile', categoryId: 'mobile-signal', icon: 'signal',
    title: { en: 'Weak or missing signal', ar: 'إشارة الشبكة ضعيفة أو غير موجودة' },
    detail: { en: 'Your phone has few bars or no service', ar: 'إشارة الشبكة ضعيفة أو لا توجد خدمة على الهاتف' } },
  { id: 'mobile-sim-settings', service: 'mobile', categoryId: 'mobile-signal', icon: 'sim',
    title: { en: 'SIM or mobile service settings', ar: 'إعدادات الشريحة أو خدمة الهاتف' },
    detail: { en: 'The selected SIM or mobile service may need checking', ar: 'قد تحتاج الشريحة المحددة أو خدمة الهاتف إلى التحقق' } },
  // 5G / 4G · Roaming
  { id: 'mobile-roaming-data', service: 'mobile', categoryId: 'mobile-roaming', icon: 'roaming',
    title: { en: 'Mobile internet not working while roaming', ar: 'إنترنت الموبايل لا يعمل أثناء التجوال' },
    detail: { en: 'You are outside your home mobile network', ar: 'أنت تستخدم الهاتف خارج الأردن وعلى شبكة أخرى' } },
];

const airplane: CheckStep = {
  id: 'airplane-mode',
  minutes: 1,
  image: media('guide-airplane-mode.jpg'),
  imageAlt: { en: 'Phone quick settings with Airplane mode off', ar: 'إعدادات الهاتف السريعة ووضع الطيران مطفأ' },
  summary: { en: 'Make sure Airplane mode is off.', ar: 'تأكد أن وضع الطيران مطفأ.' },
  guide: [
    { text: { en: 'Swipe down from the top of the screen to open quick settings.', ar: 'اسحب من أعلى الشاشة للأسفل لفتح الإعدادات السريعة.' } },
    { text: { en: 'Find the airplane icon. If it is highlighted, Airplane mode is on.', ar: 'ابحث عن أيقونة الطائرة. إذا كانت مضاءة فوضع الطيران مفعّل.' }, image: media('guide-airplane-mode.jpg'), imageAlt: { en: 'Phone quick settings with Airplane mode off', ar: 'إعدادات الهاتف السريعة ووضع الطيران مطفأ' } },
    { text: { en: 'Tap it once to turn it off.', ar: 'اضغط عليها مرة واحدة لإيقافه.' } },
    { text: { en: 'Wait about 30 seconds until the signal bars come back.', ar: 'انتظر نحو 30 ثانية حتى تظهر أشرطة الإشارة من جديد.' } },
  ],
  title: { en: 'Check Airplane mode', ar: 'تحقق من وضع الطيران' },
  detail: {
    en: 'Make sure Airplane mode is off. If it was on, turn it off and wait briefly for the phone to reconnect.',
    ar: 'تأكد من إيقاف وضع الطيران. إذا كان مفعّلاً، أوقفه وانتظر قليلاً حتى يعاود الهاتف الاتصال.',
  },
};

/** Check steps per service. Issues can override with their own list. */
export const stepsByService: Record<ServiceType, CheckStep[]> = {
  gsm: [
    airplane,
    {
      id: 'selected-sim',
      minutes: 2,
      image: media('guide-selected-sim.jpg'),
      imageAlt: { en: 'Phone settings showing two SIMs, the first one on', ar: 'إعدادات الهاتف تظهر شريحتين والأولى مفعّلة' },
      summary: { en: 'If you use two SIMs, check the right one is on.', ar: 'إذا كنت تستخدم شريحتين، تأكد من تفعيل الشريحة الصحيحة.' },
      guide: [
        { text: { en: 'Open Settings, then SIM cards or Mobile network.', ar: 'افتح الإعدادات ثم الشرائح أو شبكة الجوال.' } },
        { text: { en: 'Find the Zain SIM for this service and check it is switched on.', ar: 'ابحث عن شريحة زين لهذه الخدمة وتأكد أنها مفعّلة.' }, image: media('guide-selected-sim.jpg'), imageAlt: { en: 'Phone settings showing two SIMs, the first one on', ar: 'إعدادات الهاتف تظهر شريحتين والأولى مفعّلة' } },
        { text: { en: 'Check it is chosen for calls, messages or data, as needed.', ar: 'تأكد أنها مختارة للمكالمات أو الرسائل أو البيانات حسب الحاجة.' } },
        { text: { en: 'Skip this if you are unsure. Do not remove the SIM.', ar: 'تخطَّ هذه الخطوة إذا لم تكن متأكداً، ولا تُخرج الشريحة.' } },
      ],
      title: { en: 'Check the selected SIM', ar: 'تحقق من الشريحة المحددة' },
      detail: {
        en: 'If your phone has more than one SIM, check that the SIM for this service is enabled. Skip this if you are unsure; do not remove the SIM.',
        ar: 'إذا كان هاتفك يستخدم أكثر من شريحة، فتحقق من تفعيل الشريحة المستخدمة لهذه الخدمة. تخطَّ الخطوة إذا لم تكن متأكداً، ولا تُخرج الشريحة.',
      },
    },
    {
      id: 'usual-call',
      minutes: 2,
      image: media('guide-usual-call.jpg'),
      imageAlt: { en: 'Person making a normal phone call at home', ar: 'شخص يجري مكالمة عادية في المنزل' },
      summary: { en: 'Try one call that is included in your plan.', ar: 'جرّب مكالمة واحدة مشمولة في باقتك.' },
      guide: [
        { text: { en: 'Pick someone you know whose number usually works.', ar: 'اختر شخصاً تعرفه ورقمه يعمل عادةً.' }, image: media('guide-usual-call.jpg'), imageAlt: { en: 'Person making a normal phone call at home', ar: 'شخص يجري مكالمة عادية في المنزل' } },
        { text: { en: 'Make sure the call is included in your plan.', ar: 'تأكد أن المكالمة مشمولة في باقتك.' } },
        { text: { en: 'Call and note whether it rings, fails, or shows a message.', ar: 'اتصل ولاحظ هل يرن الهاتف أم تفشل المكالمة أم تظهر رسالة.' } },
        { text: { en: 'Never test with emergency numbers or a paid international or roaming call.', ar: 'لا تستخدم أرقام الطوارئ أو مكالمة دولية أو تجوال برسوم للاختبار.' } },
      ],
      title: { en: 'Try one usual call', ar: 'جرّب إجراء مكالمة عادية' },
      detail: {
        en: 'If you test, call someone you know only if the call is included in your plan. Never use emergency numbers or a paid international or roaming call as a test.',
        ar: 'إذا رغبت في الاختبار، فاتصل بشخص تعرفه بشرط أن تكون المكالمة مشمولة ضمن باقتك. لا تستخدم أرقام الطوارئ، ولا تُجرِ مكالمة دولية أو أثناء التجوال إذا كانت برسوم.',
      },
    },
  ],
  fiber: [
    {
      id: 'router-modem',
      minutes: 1,
      image: media('guide-fiber-router-modem.jpg'),
      imageAlt: { en: 'Fiber router connected to the modem', ar: 'راوتر الفايبر موصول بالمودم' },
      summary: { en: 'Check the cable between router and modem is firmly in.', ar: 'تأكد أن الكابل بين الراوتر والمودم موصول بإحكام.' },
      guide: [
        { text: { en: 'Find the router and the fiber modem (the small box near the wall).', ar: 'حدد مكان الراوتر ومودم الفايبر (الجهاز الصغير قرب الجدار).' } },
        { text: { en: 'Follow the cable that connects them.', ar: 'تتبّع الكابل الذي يصل بينهما.' }, image: media('guide-fiber-router-modem.jpg'), imageAlt: { en: 'Fiber router connected to the modem', ar: 'راوتر الفايبر موصول بالمودم' } },
        { text: { en: 'Check both plugs look fully pushed in.', ar: 'تأكد أن طرفي الكابل يبدوان مثبّتين بالكامل.' } },
        { text: { en: 'Do not force or unplug anything.', ar: 'لا تسحب أو تفصل أي شيء بالقوة.' } },
      ],
      title: { en: 'Check the router and modem connection', ar: 'تحقق من توصيل الراوتر والمودم' },
      detail: {
        en: 'Look at the cable between the router and modem. Check that the plugs appear firmly connected; do not force or unplug anything.',
        ar: 'تحقق بصرياً من أن الكابل الذي يصل الراوتر بالمودم موصول بإحكام. لا تسحبه أو تفصله بالقوة.',
      },
    },
    {
      id: 'visible-cables',
      minutes: 2,
      image: media('guide-fiber-cable.jpg'),
      imageAlt: { en: 'Fiber cable running along the wall', ar: 'كابل الفايبر على الجدار' },
      summary: { en: 'Look for visible damage or tight bends.', ar: 'ابحث عن تلف ظاهر أو انحناء شديد.' },
      guide: [
        { text: { en: 'Follow the thin fiber cable from the wall to the modem.', ar: 'تتبّع كابل الفايبر الرفيع من الجدار إلى المودم.' }, image: media('guide-fiber-cable.jpg'), imageAlt: { en: 'Fiber cable running along the wall', ar: 'كابل الفايبر على الجدار' } },
        { text: { en: 'Look for cuts, crushed spots, or sharp bends.', ar: 'ابحث عن قطع أو أجزاء مضغوطة أو انحناءات حادة.' } },
        { text: { en: 'Do not touch, unplug, or look into the fiber connector.', ar: 'لا تلمس رأس الكابل أو تفصله أو تنظر داخله.' } },
        { text: { en: 'If the cable looks damaged, add a photo and ask for help.', ar: 'إذا بدا الكابل تالفاً، أضف صورة واطلب المساعدة.' } },
      ],
      title: { en: 'Look at visible cables only', ar: 'افحص كابل الفايبر الظاهر فقط' },
      detail: {
        en: 'Look for visible damage or a tight bend. Do not touch, unplug, or look into a fiber connector; ask for help if a cable looks damaged.',
        ar: 'ابحث عن تلف ظاهر أو انحناء شديد في كابل الفايبر. لا تلمس رأس الكابل أو تفصله أو تنظر داخله؛ اطلب المساعدة إذا بدا تالفاً.',
      },
    },
    {
      id: 'router-lights',
      minutes: 1,
      image: media('guide-router-lights.jpg'),
      imageAlt: { en: 'Router with its status lights on', ar: 'راوتر ولمبات الحالة مضاءة' },
      summary: { en: 'Note which lights are on, off, red, or blinking.', ar: 'لاحظ أي اللمبات مضاءة أو مطفأة أو حمراء أو تومض.' },
      guide: [
        { text: { en: 'Look at the front of the router.', ar: 'انظر إلى واجهة الراوتر.' }, image: media('guide-router-lights.jpg'), imageAlt: { en: 'Router with its status lights on', ar: 'راوتر ولمبات الحالة مضاءة' } },
        { text: { en: 'Check that the power light is on.', ar: 'تأكد أن لمبة الطاقة مضاءة.' } },
        { text: { en: 'Check the internet light: is it on, off, red, or blinking?', ar: 'تحقق من لمبة الإنترنت: هل هي مضاءة أم مطفأة أم حمراء أم تومض؟' } },
        { text: { en: 'Blinking can be normal for a minute while it connects. A photo helps our team.', ar: 'قد يكون الوميض طبيعياً لدقيقة أثناء الاتصال. الصورة تساعد فريقنا.' } },
      ],
      title: { en: 'Look at the router lights', ar: 'تحقق من لمبات الراوتر' },
      detail: {
        en: 'Notice whether the power and internet lights are on, off, red, or blinking. A blinking light may be normal while the device connects.',
        ar: 'تحقق من لمبات الطاقة والإنترنت: هل هي مضاءة أم مطفأة أم حمراء أم تومض؟ قد يكون الوميض طبيعياً أثناء الاتصال.',
      },
    },
  ],
  mobile: [
    {
      id: 'mobile-data',
      minutes: 1,
      image: media('guide-mobile-data.jpg'),
      imageAlt: { en: 'Phone settings with Mobile Data switched on', ar: 'إعدادات الهاتف وبيانات الموبايل مفعّلة' },
      summary: { en: 'Make sure Mobile Data is on.', ar: 'تأكد أن بيانات الموبايل مفعّلة.' },
      guide: [
        { text: { en: 'Open Settings, then Mobile network or Cellular.', ar: 'افتح الإعدادات ثم شبكة الجوال أو البيانات الخلوية.' } },
        { text: { en: 'Check that Mobile Data is switched on.', ar: 'تأكد من تشغيل بيانات الموبايل.' }, image: media('guide-mobile-data.jpg'), imageAlt: { en: 'Phone settings with Mobile Data switched on', ar: 'إعدادات الهاتف وبيانات الموبايل مفعّلة' } },
        { text: { en: 'If you use two SIMs, check that data uses your Zain SIM.', ar: 'إذا كنت تستخدم شريحتين، تأكد أن البيانات على شريحة زين.' } },
        { text: { en: 'If the setting is unfamiliar, leave it unchanged and ask for help.', ar: 'إذا لم تكن تعرف هذا الإعداد، اتركه كما هو واطلب المساعدة.' } },
      ],
      title: { en: 'Check Mobile Data', ar: 'تحقق من بيانات الموبايل' },
      detail: {
        en: 'Make sure Mobile Data is on for the SIM you use. If the setting is unfamiliar, leave it unchanged and ask for help.',
        ar: 'تأكد من تشغيل بيانات الموبايل للشريحة التي تستخدمها. إذا لم تكن تعرف هذا الإعداد، اتركه كما هو واطلب المساعدة.',
      },
    },
    airplane,
    {
      id: 'another-place',
      minutes: 3,
      image: media('guide-another-place.jpg'),
      imageAlt: { en: 'Person by a window checking the signal bars', ar: 'شخص بجانب النافذة يتحقق من قوة الإشارة' },
      summary: { en: 'If convenient, compare the signal in another spot.', ar: 'إذا كان مناسباً، قارن الإشارة في مكان آخر.' },
      guide: [
        { text: { en: 'Note the signal bars where you are now.', ar: 'لاحظ أشرطة الإشارة في مكانك الحالي.' } },
        { text: { en: 'If safe, move near a window or to a spot where signal is usually better.', ar: 'إذا كان آمناً، اقترب من نافذة أو مكان تكون فيه الإشارة أفضل عادةً.' }, image: media('guide-another-place.jpg'), imageAlt: { en: 'Person by a window checking the signal bars', ar: 'شخص بجانب النافذة يتحقق من قوة الإشارة' } },
        { text: { en: 'Open a website or video again and compare.', ar: 'افتح موقعاً أو فيديو مرة أخرى وقارن.' } },
        { text: { en: 'Do not travel just to perform this check.', ar: 'لا تنتقل إلى مكان آخر لمجرد إجراء هذا الفحص.' } },
      ],
      title: { en: 'Compare service in another place', ar: 'قارن الخدمة في مكان آخر' },
      detail: {
        en: 'If safe and convenient, try a place where your phone usually gets stronger signal. Do not travel just to perform this check.',
        ar: 'إذا كان ذلك آمناً ومناسباً، جرّب مكاناً تحصل فيه عادةً على إشارة أقوى. لا تنتقل إلى مكان آخر لمجرد إجراء هذا الفحص.',
      },
    },
  ],
};

/** Per-issue step overrides (empty for now; add when content differs). */
export const stepsByIssue: Record<string, CheckStep[]> = {};
