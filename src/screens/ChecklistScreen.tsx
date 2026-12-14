import { Camera, Check, CircleCheck, Info, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { CheckStep, EvidenceUpload, IconName } from '@/domain/types';
import { useFlow, useSelection } from '@/features/diagnostics/FlowProvider';
import { useAsync } from '@/features/diagnostics/hooks';
import { useI18n } from '@/i18n/I18nProvider';
import { useServices } from '@/services/ServicesProvider';
import {
  AppHeader,
  BackArrow,
  Breadcrumb,
  Button,
  Dialog,
  ErrorNote,
  ForwardArrow,
  Icon,
  Loading,
  Page,
  PageHeading,
  ProgressBar,
} from '@/ui/components';

/** Loads the check steps for the chosen issue. */
function useCheckSteps() {
  const { catalog } = useServices();
  const { state } = useFlow();
  return useAsync(() => catalog.listCheckSteps(state.issueId!), [catalog, state.issueId]);
}

/** A hidden file input for one check's photo or video, and what was added. */
function useEvidencePicker(step?: CheckStep) {
  const { evidence: evidenceService } = useServices();
  const { state, dispatch } = useFlow();
  const ref = useRef<HTMLInputElement>(null);
  const evidence: EvidenceUpload | undefined = step ? state.evidence[step.id] : undefined;

  const onFile = async (file?: File) => {
    if (!file || !step) return;
    const uploaded = await evidenceService.upload(step.id, file);
    dispatch({ type: 'add-evidence', evidence: uploaded });
  };

  const input = (
    <input
      ref={ref}
      className="visually-hidden"
      type="file"
      accept="image/*,video/*"
      capture="environment"
      tabIndex={-1}
      aria-hidden="true"
      onChange={(e) => onFile(e.target.files?.[0])}
    />
  );
  return { input, evidence, open: () => ref.current?.click() };
}

/* ------------------------------------------------------------------ */
/* All checks on one page                                              */
/* ------------------------------------------------------------------ */

export function ChecklistScreen() {
  const { state, dispatch } = useFlow();
  const { t, pick } = useI18n();
  const { service, category, issue } = useSelection();
  const steps = useCheckSteps();
  const [videoStep, setVideoStep] = useState<CheckStep>();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const list = steps.data ?? [];
  const total = list.length;
  const done = list.filter((s) => state.completedStepIds.includes(s.id)).length;
  const ready = total > 0 && done === total;
  const kind = state.service ?? 'gsm';

  const closeVideo = useCallback(() => setVideoStep(undefined), []);
  const closeConfirm = useCallback(() => setConfirmOpen(false), []);

  // Coming back from a check's details: bring that check into view.
  const returnTo = state.detailStepId;
  useEffect(() => {
    if (!returnTo || !total) return;
    const card = document.getElementById(`check-${returnTo}`);
    card?.scrollIntoView?.({ block: 'center' });
    card?.querySelector<HTMLElement>('.check-action-details')?.focus({ preventScroll: true });
  }, [returnTo, total]);

  const crumbs = [service?.title, category?.title, issue?.title].filter(Boolean).map((x) => pick(x!));

  return (
    <>
      <AppHeader progress={4} />
      <Page
        actions={
          <>
            <p className={`checks-status ${ready ? 'is-ready' : ''}`} role="status">
              {total > 0 && (ready ? t.allChecksDone : t.stepsRemaining(total - done))}
            </p>
            <Button
              disabled={!ready}
              onClick={() => {
                setConfirmed(false);
                setConfirmOpen(true);
              }}
            >
              {t.startScan}
              <ForwardArrow />
            </Button>
            <Button variant="quiet" size="sm" onClick={() => dispatch({ type: 'back' })}>
              <BackArrow />
              {t.back}
            </Button>
          </>
        }
      >
        <Breadcrumb items={crumbs} />
        <PageHeading title={t.checklistTitle[kind]} intro={t.checklistIntro[kind]} />
        {steps.loading && !steps.data && <Loading rows={3} />}
        {steps.error ? <ErrorNote onRetry={steps.reload} /> : null}
        {total > 0 && (
          <div className="steps-progress">
            <p>{t.stepsDone(done, total)}</p>
            <ProgressBar value={(done / total) * 100} label={t.stepsDone(done, total)} />
          </div>
        )}
        {total > 0 && (
          <ol className="check-list">
            {list.map((step, i) => (
              <CheckCard key={step.id} step={step} index={i} onVideo={() => setVideoStep(step)} />
            ))}
          </ol>
        )}
        <p className="safety-note">{t.safetyNote}</p>
      </Page>

      <HowToDialog step={videoStep} fallbackIcon={issue?.icon ?? 'phone'} onClose={closeVideo} />

      <Dialog
        open={confirmOpen}
        title={t.confirmTitle}
        onClose={closeConfirm}
        center
        mark={<CircleCheck size={26} strokeWidth={2} />}
      >
        <p>{t.confirmIntro}</p>
        <label className="agreement">
          <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
          <span>{t.confirmCheckbox}</span>
        </label>
        <div className="dialog-actions">
          <Button variant="outline" onClick={closeConfirm}>
            {t.reviewSteps}
          </Button>
          <Button disabled={!confirmed} onClick={() => dispatch({ type: 'start-scan' })}>
            {t.startScan}
            <ForwardArrow />
          </Button>
        </div>
      </Dialog>
    </>
  );
}

function CheckCard({ step, index, onVideo }: { step: CheckStep; index: number; onVideo: () => void }) {
  const { state, dispatch } = useFlow();
  const { t, pick } = useI18n();
  const picker = useEvidencePicker(step);
  const done = state.completedStepIds.includes(step.id);
  const title = pick(step.title);
  const headingId = `check-title-${step.id}`;

  return (
    <li id={`check-${step.id}`} className={`check-card ${done ? 'is-done' : ''}`} aria-labelledby={headingId}>
      <div className="check-head">
        <span className="check-index" aria-hidden="true">
          {done ? <Check size={16} strokeWidth={3} className="pop-in" /> : index + 1}
        </span>
        <div className="check-text">
          <h2 id={headingId}>
            <span className="visually-hidden">{t.checkNumber(index + 1)}: </span>
            {title}
          </h2>
          <p>{pick(step.summary ?? step.detail)}</p>
        </div>
      </div>
      {picker.input}
      <div className="check-actions">
        <CheckAction icon={<Play size={18} aria-hidden="true" />} label={t.actionVideo} check={title} onClick={onVideo} />
        <CheckAction
          className="check-action-details"
          icon={<Info size={18} aria-hidden="true" />}
          label={t.actionDetails}
          check={title}
          onClick={() => dispatch({ type: 'open-step-details', stepId: step.id })}
        />
        <CheckAction
          className={picker.evidence ? 'is-added' : ''}
          icon={picker.evidence ? <Check size={18} className="pop-in" aria-hidden="true" /> : <Camera size={18} aria-hidden="true" />}
          label={picker.evidence ? t.actionMediaAdded : t.actionMedia}
          check={title}
          onClick={picker.open}
        />
        <CheckAction
          className="check-action-done"
          pressed={done}
          icon={<CircleCheck size={18} aria-hidden="true" />}
          label={done ? t.actionIsDone : t.actionDone}
          check={title}
          onClick={() => dispatch({ type: 'toggle-step', stepId: step.id })}
        />
      </div>
    </li>
  );
}

function CheckAction({
  icon,
  label,
  check,
  onClick,
  pressed,
  className = '',
}: {
  icon: ReactNode;
  label: string;
  check: string;
  onClick: () => void;
  pressed?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className={`check-action ${className}`.trim()}
      aria-label={t.actionLabel(label, check)}
      aria-pressed={pressed}
      onClick={onClick}
    >
      <span className="check-action-icon">{icon}</span>
      <span className="check-action-label" aria-hidden="true">
        {label}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* More details: guided step-by-step instructions with photos          */
/* ------------------------------------------------------------------ */

export function StepDetailsScreen() {
  const { state, dispatch } = useFlow();
  const { t, pick } = useI18n();
  const { issue } = useSelection();
  const { isDemo } = useServices();
  const steps = useCheckSteps();
  const [videoOpen, setVideoOpen] = useState(false);
  const closeVideo = useCallback(() => setVideoOpen(false), []);

  const list = steps.data ?? [];
  const index = list.findIndex((s) => s.id === state.detailStepId);
  const step: CheckStep | undefined = list[index];
  const picker = useEvidencePicker(step);
  const done = step ? state.completedStepIds.includes(step.id) : false;
  const fallbackIcon = issue?.icon ?? 'phone';

  return (
    <>
      <AppHeader progress={4} />
      <Page
        actions={
          <>
            <Button
              disabled={!step}
              onClick={() => step && (done ? dispatch({ type: 'back' }) : dispatch({ type: 'complete-step', stepId: step.id }))}
            >
              {done ? <CircleCheck size={18} aria-hidden="true" /> : null}
              {done ? t.alreadyDone : t.doneAndBack}
              {done ? null : <ForwardArrow />}
            </Button>
            <Button variant="quiet" size="sm" onClick={() => dispatch({ type: 'back' })}>
              <BackArrow />
              {t.backToChecks}
            </Button>
          </>
        }
      >
        {steps.loading && !steps.data && <Loading />}
        {steps.error ? <ErrorNote onRetry={steps.reload} /> : null}
        {step && (
          <>
            <p className="details-kicker">{t.checkOf(index + 1, list.length)}</p>
            <PageHeading title={pick(step.title)} intro={pick(step.detail)} />
            {done && (
              <p className="step-done" role="status">
                <CircleCheck size={16} aria-hidden="true" /> {t.stepDone}
              </p>
            )}
            {step.guide && step.guide.length > 0 ? (
              <section className="guide" aria-labelledby="guide-title">
                <h2 id="guide-title">{t.guideTitle}</h2>
                <ol className="guide-list">
                  {step.guide.map((g, i) => (
                    <li key={i} className="guide-item">
                      <span className="guide-num" aria-hidden="true">
                        {i + 1}
                      </span>
                      <div className="guide-body">
                        <p>{pick(g.text)}</p>
                        {g.image && (
                          <StepImage
                            src={g.image}
                            alt={g.imageAlt ? pick(g.imageAlt) : ''}
                            fallbackIcon={fallbackIcon}
                          />
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ) : (
              step.image && (
                <StepImage src={step.image} alt={step.imageAlt ? pick(step.imageAlt) : ''} fallbackIcon={fallbackIcon} />
              )
            )}
            <div className="details-tools">
              <Button variant="outline" onClick={() => setVideoOpen(true)}>
                <Play size={18} aria-hidden="true" />
                {t.howToVideo}
              </Button>
              {picker.input}
              <Button variant="outline" className={picker.evidence ? 'is-added' : ''} onClick={picker.open}>
                {picker.evidence ? <Check size={18} className="pop-in" aria-hidden="true" /> : <Camera size={18} aria-hidden="true" />}
                {picker.evidence ? t.actionMediaAdded : t.mediaButton}
              </Button>
            </div>
            {picker.evidence && <p className="evidence-file">{picker.evidence.fileName}</p>}
            <p className="evidence-note">{isDemo ? t.evidenceLocalNote : t.evidenceUploadNote}</p>

            <p className="safety-note">{t.safetyNote}</p>
          </>
        )}
      </Page>
      <HowToDialog step={videoOpen ? step : undefined} fallbackIcon={fallbackIcon} onClose={closeVideo} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

function HowToDialog({ step, fallbackIcon, onClose }: { step?: CheckStep; fallbackIcon: IconName; onClose: () => void }) {
  const { t, pick } = useI18n();
  const { isDemo } = useServices();
  // Keep the last step while the dialog animates out.
  const [shown, setShown] = useState(step);
  useEffect(() => {
    if (step) setShown(step);
  }, [step]);
  const s = step ?? shown;
  if (!s) return null;
  return (
    <Dialog open={!!step} title={t.watchThisCheck} onClose={onClose}>
      <div className="howto-media">
        {s.videoUrl ? (
          <video src={s.videoUrl} controls playsInline poster={s.image} />
        ) : (
          <>
            <StepImage src={s.image} alt={s.imageAlt ? pick(s.imageAlt) : ''} fallbackIcon={fallbackIcon} square />
            <span className="howto-play" aria-hidden="true">
              <Play size={16} fill="currentColor" />
            </span>
          </>
        )}
      </div>
      <h3>{pick(s.title)}</h3>
      <p>{pick(s.summary ?? s.detail)}</p>
      {isDemo && !s.videoUrl && <p className="dialog-note">{t.demoClipNote}</p>}
    </Dialog>
  );
}

function StepImage({
  src,
  alt,
  fallbackIcon,
  square = false,
}: {
  src?: string;
  alt: string;
  fallbackIcon: IconName;
  square?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`step-image ${square ? 'square' : ''}`}>
      {src && !failed ? (
        <img src={src} alt={alt} onError={() => setFailed(true)} loading="lazy" />
      ) : (
        <span className="step-illustration" aria-hidden="true">
          <Icon name={fallbackIcon} size={44} />
        </span>
      )}
    </div>
  );
}
