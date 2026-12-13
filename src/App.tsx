import { FlowProvider, useFlow } from '@/features/diagnostics/FlowProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { BillingScreens } from '@/screens';
import { ChecklistScreen } from '@/screens/ChecklistScreen';
import { ContactScreen } from '@/screens/ContactScreen';
import { ResultScreen, ScanScreen } from '@/screens/ScanResultScreens';
import { CategoryScreen, IssueScreen, ServiceScreen } from '@/screens/SelectionScreens';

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
        <CurrentScreen />
      </FlowProvider>
    </div>
  );
}
