import { useRef } from 'react';
import type { Screen } from '@/features/diagnostics/flow';
import { FlowProvider, useFlow } from '@/features/diagnostics/FlowProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { BillingScreens } from '@/screens';
import { ChecklistScreen, StepDetailsScreen } from '@/screens/ChecklistScreen';
import { ContactScreen } from '@/screens/ContactScreen';
import { ResultScreen, ScanScreen } from '@/screens/ScanResultScreens';
import { CategoryScreen, IssueScreen, ServiceScreen } from '@/screens/SelectionScreens';
import { useDirection, useEnterMotion } from '@/ui/motion';

/** Journey order, used only to pick the slide direction between screens. */
const ORDER: Screen[] = [
  'service',
  'category',
  'issue',
  'checklist',
  'step-details',
  'scan',
  'result',
  'invoices',
  'payment',
  'payment-review',
  'payment-complete',
  'contact',
];

/** Wraps the current screen and animates it in when the screen changes. */
function AnimatedScreen() {
  const { state } = useFlow();
  const ref = useRef<HTMLDivElement>(null);
  const direction = useDirection(ORDER.indexOf(state.screen));
  useEnterMotion(ref, state.screen, direction);
  return (
    <div ref={ref} className="screen" data-screen={state.screen}>
      <CurrentScreen />
    </div>
  );
}

function CurrentScreen() {
  const { state } = useFlow();
  switch (state.screen) {
    case 'service':
      return <ServiceScreen />;
    case 'category':
      return <CategoryScreen />;
    case 'issue':
      return <IssueScreen />;
    case 'checklist':
      return <ChecklistScreen />;
    case 'step-details':
      return <StepDetailsScreen />;
    case 'scan':
      return <ScanScreen />;
    case 'result':
      return <ResultScreen />;
    case 'invoices':
      return <BillingScreens.Invoices />;
    case 'payment':
    case 'payment-review':
    case 'payment-complete':
      return <BillingScreens.Payment />;
    case 'contact':
      return <ContactScreen />;
  }
}

export function App() {
  const { dir, locale } = useI18n();
  return (
    <div className="app" dir={dir} lang={locale}>
      <FlowProvider>
        <AnimatedScreen />
      </FlowProvider>
    </div>
  );
}
