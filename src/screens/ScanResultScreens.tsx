import { CircleAlert, CircleCheck, Download, Gauge, ReceiptText, Timer, Upload, X } from 'lucide-react';
import { useMemo } from 'react';
import type { DiagnosticRequest, FollowUpAction } from '@/domain/types';
import { useFlow, useSelection } from '@/features/diagnostics/FlowProvider';
import { useDiagnosticRun } from '@/features/diagnostics/hooks';
import { useI18n } from '@/i18n/I18nProvider';
import { useServices } from '@/services/ServicesProvider';
import { AppHeader, BackArrow, Button, ForwardArrow, Icon, Ltr, Page, PageHeading, ProgressBar } from '@/ui/components';
import { useCountUp } from '@/ui/motion';

export function ScanScreen() {
  const { state, dispatch } = useFlow();
  const { isDemo } = useServices();
  const { t, pick, locale } = useI18n();
  const { service } = useSelection();
  const kind = state.service ?? 'gsm';

  // Built once per scan so the run is not restarted on re-render.
  const request = useMemo<DiagnosticRequest>(
    () => ({
      service: kind,
      categoryId: state.categoryId!,
      issueId: state.issueId!,
      completedStepIds: state.completedStepIds,
      evidenceIds: Object.values(state.evidence).map((e) => e.id),
      locale,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const run = useDiagnosticRun(request, (result) => dispatch({ type: 'scan-complete', result }));

  return (
    <>
      <AppHeader progress={5} />
      <Page
        actions={
          <>
            <Button variant="secondary" onClick={() => dispatch({ type: 'cancel-scan' })}>
              <X size={18} aria-hidden="true" />
              {isDemo ? t.cancelScan : t.cancelScanLive}
            </Button>
            <Button variant="quiet" size="sm" onClick={() => dispatch({ type: 'back' })}>
              <BackArrow />
              {t.back}
            </Button>
          </>
        }
      >
        <p className="kicker">
          {isDemo ? t.scanKicker : t.scanKickerLive} · {service ? pick(service.title) : ''}
        </p>
        <div className={`scan-visual scan-${kind}`} aria-hidden="true">
          <Icon name={kind} size={40} />
          <span className="scan-pulse" />
          <span className="scan-pulse scan-pulse-late" />
        </div>
        <PageHeading center title={t.scanTitle[kind]} intro={isDemo ? t.scanIntro : t.scanIntroLive} />

        <ProgressBar
          value={run.percent}
          active={!run.error && run.percent < 100}
          label={isDemo ? t.scanProgress : t.scanProgressLive}
        />
        <div className="scan-progress-line">
          <span>{isDemo ? t.scanProgress : t.scanProgressLive}</span>
          <strong>
            <Ltr>{run.percent}%</Ltr>
          </strong>
        </div>

        {run.error ? (
          <div className="error-note" role="alert">
            <p>{t.scanError}</p>
            <Button variant="secondary" size="sm" onClick={run.retry}>
              {t.tryAgain}
            </Button>
          </div>
        ) : (
          <div className="scan-activity" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>
              <small>{t.checking}</small>
              <strong key={run.check}>{run.check ? t.checks[run.check] : '…'}</strong>
            </span>
          </div>
        )}

        {run.speed && (
          <section className="speed-test" aria-label={isDemo ? t.speedTitle : t.speedTitleLive}>
            <h2>
              <Gauge size={18} aria-hidden="true" />
              {isDemo || !run.speed.measured ? t.speedTitle : t.speedTitleLive}
            </h2>
            {!run.speed.measured && <p>{t.speedNote}</p>}
            <div className="speed-main">
              <span>
                <Download size={16} aria-hidden="true" />
                {t.download}
              </span>
              <strong>
                <Ltr>
                  <CountUp value={run.speed.downloadMbps} decimals={2} />
                  <small> Mbps</small>
                </Ltr>
              </strong>
            </div>
            <div className="speed-sub">
              <div>
                <span>
                  <Upload size={15} aria-hidden="true" />
                  {t.upload}
                </span>
                <strong>
                  <Ltr>
                    <CountUp value={run.speed.uploadMbps} /> <small>Mbps</small>
                  </Ltr>
                </strong>
              </div>
              <div>
                <span>
                  <Timer size={15} aria-hidden="true" />
                  {t.latency}
                </span>
                <strong>
                  <Ltr>
                    <CountUp value={run.speed.latencyMs} /> <small>ms</small>
                  </Ltr>
                </strong>
              </div>
            </div>
          </section>
        )}
        {isDemo && <p className="fine-print">{t.scanDisclaimer}</p>}
      </Page>
    </>
  );
}

export function ResultScreen() {
  const { state, dispatch } = useFlow();
  const { isDemo, support } = useServices();
  const { t, pick, money } = useI18n();
  const { service, issue } = useSelection();
  const result = state.result;
  if (!result) return null;

  const StatusIcon = result.kind === 'billing' ? ReceiptText : result.kind === 'network-issue' ? CircleAlert : CircleCheck;

  const runAction = (action: FollowUpAction) => {
    switch (action) {
      case 'pay-invoice':
        return dispatch({ type: 'pay', invoiceIds: [], origin: 'result' });
      case 'view-invoices':
        return dispatch({ type: 'open-invoices' });
      case 'site-visit':
        void support.createRequest({
          channel: 'visit',
          service: result.service,
          issueId: result.issueId,
          resultReference: result.reference,
        });
        return dispatch({ type: 'open-contact', requested: 'visit' });
      case 'contact':
        return dispatch({ type: 'open-contact' });
      case 'finish':
        return dispatch({ type: 'restart' });
    }
  };

  const primary = result.actions.filter((a) => a !== 'finish');

  return (
    <>
      <AppHeader progress={6} />
      <Page
        actions={
          <>
            {primary.map((action, i) => (
              <Button key={action} variant={i === 0 ? 'primary' : 'outline'} onClick={() => runAction(action)}>
                {t.actions[action]}
                {i === 0 && <ForwardArrow />}
              </Button>
            ))}
            {result.actions.includes('finish') && (
              <Button variant="quiet" onClick={() => runAction('finish')}>
                {t.actions.finish}
              </Button>
            )}
          </>
        }
      >
        <p className="kicker">
          {isDemo ? t.resultKicker : t.resultKickerLive} · {service ? pick(service.title) : ''}
        </p>
        <div className={`result-mark result-mark-${result.kind}`} aria-hidden="true">
          <CircleCheck size={46} strokeWidth={2.2} />
        </div>
        <h1 className="result-heading">{isDemo ? t.reviewComplete : t.reviewCompleteLive}</h1>

        <article className={`result-card result-${result.kind}`}>
          <p className="result-status">
            <StatusIcon size={18} aria-hidden="true" />
            {pick(result.kicker)}
          </p>
          <h2>{pick(result.title)}</h2>
          {pick(result.description) && <p className="result-description">{pick(result.description)}</p>}
          <dl className="result-rows">
            {result.billing && (
              <div className="result-row emphasis">
                <dt>{t.pendingInvoices(result.billing.pendingInvoices)}</dt>
                <dd>
                  <Ltr>{money(result.billing.amountDue)}</Ltr>
                </dd>
              </div>
            )}
            {result.reference && (
              <div className="result-row">
                <dt>{isDemo ? t.exampleReference : t.reference}</dt>
                <dd>
                  <Ltr>{result.reference}</Ltr>
                </dd>
              </div>
            )}
            {issue && (
              <div className="result-row">
                <dt>{t.selectedConcern}</dt>
                <dd>{pick(issue.title)}</dd>
              </div>
            )}
            <div className="result-row">
              <dt>{t.checksComplete}</dt>
              <dd>
                <Ltr>
                  {result.completedChecks} / {result.totalChecks}
                </Ltr>
              </dd>
            </div>
          </dl>
        </article>
        {isDemo && result.kind === 'billing' && <p className="fine-print">{t.invoiceDisclaimer}</p>}
        {isDemo && <p className="fine-print">{t.resultDisclaimer}</p>}
      </Page>
    </>
  );
}


/** Speed figure that counts up when it arrives, ending on the exact value the service sent. */
function CountUp({ value, decimals }: { value: number; decimals?: number }) {
  const shown = useCountUp(value);
  const places = decimals ?? (String(value).split('.')[1] ?? '').length;
  return <span className="count-up">{shown.toFixed(places)}</span>;
}
