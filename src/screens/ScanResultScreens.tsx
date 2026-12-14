import { Check, CircleAlert, CircleCheck, Copy, Download, Gauge, ReceiptText, Timer, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { DiagnosticRequest, DiagnosticResult, FollowUpAction, Locale } from '@/domain/types';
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
  const { t, pick, locale } = useI18n();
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
  const checkedAt = result.completedAt ? formatTime(result.completedAt, locale) : undefined;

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

        <article className={`result-card verdict verdict-${result.kind}`} aria-labelledby="verdict-title">
          <header className="verdict-head">
            <p className="verdict-done">
              <CircleCheck size={15} aria-hidden="true" />
              <span>{isDemo ? t.reviewComplete : t.reviewCompleteLive}</span>
              {checkedAt && (
                <span className="verdict-time">
                  · <Ltr>{checkedAt}</Ltr>
                </span>
              )}
            </p>
            <div className="verdict-badge" aria-hidden="true">
              <StatusIcon size={30} strokeWidth={2.1} />
            </div>
            <p className="verdict-status">{pick(result.kicker)}</p>
            <h1 id="verdict-title" className="verdict-title">
              {pick(result.title)}
            </h1>
            {pick(result.description) && <p className="verdict-description">{pick(result.description)}</p>}
          </header>

          <div className="verdict-body">
            {result.billing && <AmountDue billing={result.billing} />}
            {result.reference && (
              <ReferenceTicket label={isDemo ? t.exampleReference : t.reference} value={result.reference} />
            )}
            {result.speed && (
              <dl className="verdict-speed" aria-label={isDemo || !result.speed.measured ? t.speedTitle : t.speedTitleLive}>
                <div>
                  <dt>
                    <Download size={14} aria-hidden="true" />
                    {t.download}
                  </dt>
                  <dd>
                    <Ltr>{result.speed.downloadMbps}</Ltr>
                    <small>Mbps</small>
                  </dd>
                </div>
                <div>
                  <dt>
                    <Upload size={14} aria-hidden="true" />
                    {t.upload}
                  </dt>
                  <dd>
                    <Ltr>{result.speed.uploadMbps}</Ltr>
                    <small>Mbps</small>
                  </dd>
                </div>
                <div>
                  <dt>
                    <Timer size={14} aria-hidden="true" />
                    {t.latency}
                  </dt>
                  <dd>
                    <Ltr>{result.speed.latencyMs}</Ltr>
                    <small>ms</small>
                  </dd>
                </div>
              </dl>
            )}

            {!!result.checks?.length && (
              <section className="verdict-checks" aria-labelledby="verdict-checks-title">
                <h2 id="verdict-checks-title">{isDemo ? t.whatWeCheckedSample : t.whatWeChecked}</h2>
                <ul>
                  {result.checks.map((check) => (
                    <li key={check.id} className={`check-${check.outcome}`}>
                      <span className="check-icon" aria-hidden="true">
                        {check.outcome === 'issue' ? <CircleAlert size={18} /> : <CircleCheck size={18} />}
                      </span>
                      <span className="check-name">{t.checks[check.id]}</span>
                      <span className="check-pill">{check.outcome === 'issue' ? t.checkIssue : t.checkClear}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <dl className="verdict-meta">
              {issue && (
                <div>
                  <dt>{t.selectedConcern.replace(/[:：]\s*$/, '')}</dt>
                  <dd>{pick(issue.title)}</dd>
                </div>
              )}
              <div>
                <dt>{t.stepsDoneLabel}</dt>
                <dd>
                  <span className="steps-dots" aria-hidden="true">
                    {Array.from({ length: Math.min(result.totalChecks, 8) }, (_, i) => (
                      <i key={i} className={i < result.completedChecks ? 'on' : undefined} />
                    ))}
                  </span>
                  <Ltr>
                    {result.completedChecks} / {result.totalChecks}
                  </Ltr>
                </dd>
              </div>
            </dl>
          </div>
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

/** The balance as the hero figure of a billing result; it counts up once, then rests on the exact amount. */
function AmountDue({ billing }: { billing: NonNullable<DiagnosticResult['billing']> }) {
  const { t, money } = useI18n();
  const shown = useCountUp(billing.amountDue.amount);
  return (
    <div className="verdict-figure">
      <span className="verdict-figure-label">{t.amountDue}</span>
      <strong>
        <Ltr>{money({ ...billing.amountDue, amount: shown })}</Ltr>
      </strong>
      <span className="verdict-chip">
        <ReceiptText size={14} aria-hidden="true" />
        {t.pendingInvoices(billing.pendingInvoices)}
      </span>
    </div>
  );
}

/** Fault reference shown as a ticket stub, with a copy button for passing it to support. */
function ReferenceTicket({ label, value }: { label: string; value: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      /* Clipboard blocked: the reference is still on screen to read out. */
    }
  };
  return (
    <div className="verdict-ticket">
      <div>
        <span className="verdict-ticket-label">{label}</span>
        <strong>
          <Ltr>{value}</Ltr>
        </strong>
        <small>{t.shareReference}</small>
      </div>
      <button type="button" className="ticket-copy" onClick={copy} aria-label={copied ? t.copied : t.copyReference}>
        {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      </button>
      <span className="visually-hidden" aria-live="polite">
        {copied ? t.copied : ''}
      </span>
    </div>
  );
}

function formatTime(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit' }).format(date);
}
