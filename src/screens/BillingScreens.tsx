import { CircleCheck, CreditCard, WalletCards } from 'lucide-react';
import { useState } from 'react';
import type { Invoice, Money, PaymentMethod } from '@/domain/types';
import { useFlow } from '@/features/diagnostics/FlowProvider';
import { useAsync } from '@/features/diagnostics/hooks';
import { useI18n } from '@/i18n/I18nProvider';
import { useServices } from '@/services/ServicesProvider';
import { AppHeader, Button, ErrorNote, ForwardArrow, InfoNote, Loading, Ltr, Page, PageHeading } from '@/ui/components';

function useOpenInvoices() {
  const { billing } = useServices();
  const { state } = useFlow();
  return useAsync(() => billing.listOpenInvoices(state.service ?? 'gsm'), [billing, state.service]);
}

const sum = (invoices: Invoice[]): Money => ({
  amount: invoices.reduce((total, inv) => total + inv.amount.amount, 0),
  currency: 'JOD',
});

export function InvoicesScreen() {
  const { isDemo } = useServices();
  const { dispatch } = useFlow();
  const { t, pick, money, date } = useI18n();
  const invoices = useOpenInvoices();
  const list = invoices.data ?? [];

  return (
    <>
      <AppHeader onBack={() => dispatch({ type: 'back' })} />
      <Page
        actions={
          list.length > 0 && (
            <Button onClick={() => dispatch({ type: 'pay', invoiceIds: list.map((i) => i.id), origin: 'invoices' })}>
              {t.payTotal} · <Ltr>{money(sum(list))}</Ltr>
              <ForwardArrow />
            </Button>
          )
        }
      >
        <PageHeading
          kicker={isDemo ? t.resultKicker : undefined}
          title={t.invoicesTitle}
          intro={isDemo ? t.invoicesIntro : t.invoicesIntroLive}
        />
        {invoices.loading && !invoices.data && <Loading rows={2} />}
        {invoices.error ? <ErrorNote onRetry={invoices.reload} /> : null}
        <div className="invoice-list">
          {list.map((invoice) => (
            <article className="invoice-card" key={invoice.id}>
              <div className="invoice-head">
                <h2>{pick(invoice.title)}</h2>
                {invoice.status !== 'paid' && (
                  <span className={`chip chip-${invoice.status}`}>{invoice.status === 'past-due' ? t.pastDue : t.due}</span>
                )}
              </div>
              <p className="invoice-meta">
                <Ltr>{invoice.id}</Ltr> · {pick(invoice.period)}
              </p>
              <p className="invoice-meta">
                {t.dueDate}: {date(invoice.dueDate)}
              </p>
              <div className="invoice-total">
                <span>{t.totalToPay}</span>
                <strong>
                  <Ltr>{money(invoice.amount)}</Ltr>
                </strong>
              </div>
              <Button
                variant="secondary"
                onClick={() => dispatch({ type: 'pay', invoiceIds: [invoice.id], origin: 'invoices' })}
              >
                {t.payInvoice}
              </Button>
            </article>
          ))}
        </div>
        {isDemo && <p className="fine-print">{t.paymentDisclaimer}</p>}
      </Page>
    </>
  );
}

const METHOD_ICONS = { card: CreditCard, wallet: WalletCards } as const;

export function PaymentScreen() {
  const { billing, isDemo } = useServices();
  const { state, dispatch } = useFlow();
  const { t, pick, money } = useI18n();
  const invoices = useOpenInvoices();
  const [paying, setPaying] = useState(false);
  const [failed, setFailed] = useState(false);

  // Paying from the result screen settles the first (oldest) invoice, as in Figma.
  const selected = (invoices.data ?? []).filter((inv, i) =>
    state.paymentInvoiceIds.length ? state.paymentInvoiceIds.includes(inv.id) : i === 0,
  );
  const total = sum(selected);
  const review = state.screen === 'payment-review';
  const complete = state.screen === 'payment-complete';

  const pay = async () => {
    if (!state.paymentMethod) return;
    setPaying(true);
    setFailed(false);
    try {
      const receipt = await billing.pay({
        invoiceIds: selected.map((i) => i.id),
        method: state.paymentMethod,
        amount: total,
      });
      if (receipt.redirectUrl) {
        window.location.assign(receipt.redirectUrl);
        return;
      }
      if (receipt.status === 'failed') setFailed(true);
      else dispatch({ type: 'payment-done', receipt });
    } catch {
      setFailed(true);
    } finally {
      setPaying(false);
    }
  };

  if (complete) {
    return (
      <>
        <AppHeader onBack={() => dispatch({ type: 'back' })} />
        <Page
          actions={
            <Button onClick={() => dispatch({ type: 'return-to-result' })}>
              {t.returnToResult}
              <ForwardArrow />
            </Button>
          }
        >
          <div className="result-mark" aria-hidden="true">
            <CircleCheck size={46} strokeWidth={2.2} />
          </div>
          <PageHeading
            center
            title={isDemo ? t.paymentCompleteTitle : t.paymentCompleteTitleLive}
            intro={isDemo ? t.paymentCompleteIntro : t.paymentCompleteIntroLive}
          />
          <div className="summary-line">
            <span>{t.totalDue}</span>
            <strong>
              <Ltr>{money(state.receipt?.amount ?? total)}</Ltr>
            </strong>
          </div>
        </Page>
      </>
    );
  }

  return (
    <>
      <AppHeader onBack={() => dispatch({ type: 'back' })} />
      <Page
        actions={
          review ? (
            <Button onClick={pay} busy={paying} disabled={paying || selected.length === 0}>
              {t.pay} · <Ltr>{money(total)}</Ltr>
              <ForwardArrow />
            </Button>
          ) : (
            <Button disabled={!state.paymentMethod} onClick={() => dispatch({ type: 'review-payment' })}>
              {t.reviewPayment}
              <ForwardArrow />
            </Button>
          )
        }
      >
        <PageHeading
          kicker={t.payKicker}
          title={review ? t.reviewTitle : t.payTitle}
          intro={review ? undefined : t.payIntro}
        />
        {invoices.loading && !invoices.data && <Loading />}
        {invoices.error ? <ErrorNote onRetry={invoices.reload} /> : null}
        <div className="pay-summary">
          {selected.map((invoice) => (
            <div className="pay-line" key={invoice.id}>
              <span>
                {pick(invoice.title)}
                <small>
                  <Ltr>{invoice.id}</Ltr>
                </small>
              </span>
              <strong>
                <Ltr>{money(invoice.amount)}</Ltr>
              </strong>
            </div>
          ))}
          <div className="pay-total">
            <span>{t.totalDue}</span>
            <strong>
              <Ltr>{money(total)}</Ltr>
            </strong>
          </div>
        </div>

        <h2 className="group-heading">{t.paymentMethod}</h2>
        {review && state.paymentMethod ? (
          <MethodOption method={state.paymentMethod} selected readOnly />
        ) : (
          <div className="method-list" role="radiogroup" aria-label={t.paymentMethod}>
            {(['card', 'wallet'] as PaymentMethod[]).map((method) => (
              <MethodOption
                key={method}
                method={method}
                selected={state.paymentMethod === method}
                onSelect={() => dispatch({ type: 'choose-payment-method', method })}
              />
            ))}
          </div>
        )}
        {failed && <ErrorNote />}
        {isDemo && <InfoNote>{t.paymentDisclaimer}</InfoNote>}
      </Page>
    </>
  );
}

function MethodOption({
  method,
  selected,
  onSelect,
  readOnly = false,
}: {
  method: PaymentMethod;
  selected: boolean;
  onSelect?: () => void;
  readOnly?: boolean;
}) {
  const { t } = useI18n();
  const MethodIcon = METHOD_ICONS[method];
  return (
    <button
      type="button"
      role={readOnly ? undefined : 'radio'}
      aria-checked={readOnly ? undefined : selected}
      className={`method ${selected ? 'is-selected' : ''}`}
      onClick={onSelect}
      disabled={readOnly}
    >
      <MethodIcon size={20} aria-hidden="true" />
      <span>{t.methods[method]}</span>
      {!readOnly && <i className="radio" aria-hidden="true" />}
    </button>
  );
}
