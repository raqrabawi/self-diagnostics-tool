import { Camera, Check, CircleCheck, Play } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import type { CheckStep, IconName } from '@/domain/types';
import { allStepsDone } from '@/features/diagnostics/flow';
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
import { useDirection } from '@/ui/motion';

export function ChecklistScreen() {
  const { catalog, evidence: evidenceService, isDemo } = useServices();
  const { state, dispatch } = useFlow();
  const { t, pick } = useI18n();
  const { service, category, issue } = useSelection();
  const steps = useAsync(() => catalog.listCheckSteps(state.issueId!), [catalog, state.issueId]);
  const [howToOpen, setHowToOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const list = steps.data ?? [];
  const total = list.length;
  const step: CheckStep | undefined = list[state.stepIndex];
  const done = state.completedStepIds.length;
  const stepDone = step ? state.completedStepIds.includes(step.id) : false;
  const evidence = step ? state.evidence[step.id] : undefined;
  const kind = state.service ?? 'gsm';
  const stepDirection = useDirection(state.stepIndex);

  const closeHowTo = useCallback(() => setHowToOpen(false), []);
  const closeConfirm = useCallback(() => setConfirmOpen(false), []);

  const markDone = () => {
    if (!step) return;
    dispatch({ type: 'complete-step', stepId: step.id, totalSteps: total });
    const willBeDone = new Set([...state.completedStepIds, step.id]).size >= total;
    if (willBeDone) {
      setConfirmed(false);
      setConfirmOpen(true);
    }
  };

  const onFile = async (file?: File) => {
    if (!file || !step) return;
    const uploaded = await evidenceService.upload(step.id, file);
    dispatch({ type: 'add-evidence', evidence: uploaded });
  };

  const crumbs = [service?.title, category?.title, issue?.title].filter(Boolean).map((x) => pick(x!));

  return (
    <>
      <AppHeader progress={4} />
      <Page
        actions={
          <>
            {stepDone && allStepsDone(state, total) ? (
              <Button onClick={() => { setConfirmed(false); setConfirmOpen(true); }}>
                {t.startScan}
                <ForwardArrow />
              </Button>
            ) : (
              <Button onClick={markDone} disabled={!step}>
                {t.markDone}
                <ForwardArrow />
              </Button>
            )}
            <Button variant="quiet" size="sm" onClick={() => dispatch({ type: 'back' })}>
              <BackArrow />
              {state.stepIndex > 0 ? t.previousStep : t.back}
            </Button>
          </>
        }
      >
        <Breadcrumb items={crumbs} />
        <PageHeading title={t.checklistTitle[kind]} intro={t.checklistIntro[kind]} />
        {steps.loading && !steps.data && <Loading />}
        {steps.error ? <ErrorNote onRetry={steps.reload} /> : null}
        {total > 0 && (
          <div className="steps-progress">
            <p>{t.stepsDone(done, total)}</p>
            <ProgressBar value={(done / total) * 100} label={t.stepsDone(done, total)} />
          </div>
        )}
        {step && (
          <article
            key={step.id}
            className={`step-card step-enter-${stepDirection}`}
            aria-labelledby={`step-${step.id}`}
          >
            <StepImage step={step} fallbackIcon={issue?.icon ?? 'phone'} />
            <div className="step-body">
              <button type="button" className="howto-link" onClick={() => setHowToOpen(true)}>
                <Play size={14} fill="currentColor" aria-hidden="true" />
                {t.howToVideo}
              </button>
              <p className="step-overline">{t.stepLabel(state.stepIndex + 1)}</p>
              <h2 id={`step-${step.id}`}>{pick(step.title)}</h2>
              <p className="step-detail">{pick(step.detail)}</p>
              {stepDone && (
                <p className="step-done" role="status">
                  <CircleCheck size={16} aria-hidden="true" /> {t.stepDone}
                </p>
              )}
              <div className="evidence">
                <p className="evidence-title">{t.evidenceTitle}</p>
                <input
                  ref={fileRef}
                  className="visually-hidden"
                  type="file"
                  accept="image/*,video/*"
                  capture="environment"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={(e) => onFile(e.target.files?.[0])}
                />
                <Button variant="outline" onClick={() => fileRef.current?.click()}>
                  {evidence ? <Check size={18} className="pop-in" aria-hidden="true" /> : <Camera size={18} aria-hidden="true" />}
                  {evidence ? `${t.evidenceAdded} · ${evidence.fileName}` : t.evidenceButton}
                </Button>
                <p className="evidence-note">{isDemo ? t.evidenceLocalNote : t.evidenceUploadNote}</p>
              </div>
            </div>
          </article>
        )}
        <p className="safety-note">{t.safetyNote}</p>
      </Page>

      {step && (
        <Dialog open={howToOpen} title={t.watchThisCheck} onClose={closeHowTo}>
          <div className="howto-media">
            {step.videoUrl ? (
              <video src={step.videoUrl} controls playsInline poster={step.image} />
            ) : (
              <>
                <StepImage step={step} fallbackIcon={issue?.icon ?? 'phone'} square />
                <span className="howto-play" aria-hidden="true">
                  <Play size={16} fill="currentColor" />
                </span>
              </>
            )}
          </div>
          <h3>{pick(step.title)}</h3>
          <p>{pick(step.detail)}</p>
          {isDemo && !step.videoUrl && <p className="dialog-note">{t.demoClipNote}</p>}
        </Dialog>
      )}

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
          <Button
            variant="outline"
            onClick={() => {
              setConfirmOpen(false);
              dispatch({ type: 'review-steps' });
            }}
          >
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

function StepImage({ step, fallbackIcon, square = false }: { step: CheckStep; fallbackIcon: IconName; square?: boolean }) {
  const { pick } = useI18n();
  const [failed, setFailed] = useState(false);
  return (
    <div className={`step-image ${square ? 'square' : ''}`}>
      {step.image && !failed ? (
        <img
          src={step.image}
          alt={step.imageAlt ? pick(step.imageAlt) : ''}
          onError={() => setFailed(true)}
          loading="lazy"
        />
      ) : (
        <span className="step-illustration" aria-hidden="true">
          <Icon name={fallbackIcon} size={44} />
        </span>
      )}
    </div>
  );
}
