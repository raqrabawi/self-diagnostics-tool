import { CircleHelp, ShieldCheck } from 'lucide-react';
import { Fragment } from 'react';
import type { Issue } from '@/domain/types';
import { useFlow, useSelection } from '@/features/diagnostics/FlowProvider';
import { useAsync } from '@/features/diagnostics/hooks';
import { useI18n } from '@/i18n/I18nProvider';
import { useServices } from '@/services/ServicesProvider';
import {
  AppHeader,
  BackArrow,
  Breadcrumb,
  Button,
  ChoiceCard,
  ErrorNote,
  Icon,
  InfoNote,
  Loading,
  Page,
  PageHeading,
} from '@/ui/components';
import { usePendingAction } from '@/ui/motion';

export function ServiceScreen() {
  const { catalog, isDemo } = useServices();
  const { state, dispatch } = useFlow();
  const { t, pick } = useI18n();
  const services = useAsync(() => catalog.listServices(), [catalog]);
  const tap = usePendingAction();

  return (
    <>
      <AppHeader progress={1} />
      <Page>
        <PageHeading kicker={t.homeKicker} title={t.homeTitle} intro={t.homeIntro} />
        {services.loading && !services.data && <Loading rows={3} />}
        {services.error ? <ErrorNote onRetry={services.reload} /> : null}
        <div className={`choice-list ${tap.pending ? 'is-pending' : ''}`} role="group" aria-label={t.homeTitle}>
          {services.data?.map((service) => (
            <ChoiceCard
              key={service.id}
              title={pick(service.title)}
              detail={pick(service.detail)}
              icon={<Icon name={service.icon} />}
              selected={state.service === service.id}
              busy={tap.pending === service.id}
              onClick={() => tap.run(service.id, () => dispatch({ type: 'select-service', service: service.id }))}
            />
          ))}
        </div>
        <InfoNote icon={<ShieldCheck size={15} />}>{isDemo ? t.homeNoteDemo : t.homeNote}</InfoNote>
      </Page>
    </>
  );
}

export function CategoryScreen() {
  const { catalog } = useServices();
  const { state, dispatch } = useFlow();
  const { t, pick } = useI18n();
  const { service } = useSelection();
  const categories = useAsync(() => catalog.listCategories(state.service!), [catalog, state.service]);
  const tap = usePendingAction();

  return (
    <>
      <AppHeader progress={2} />
      <Page actions={<BackButton />}>
        <PageHeading kicker={service ? pick(service.title) : undefined} title={t.categoryTitle} intro={t.chooseIntro} />
        {categories.loading && !categories.data && <Loading rows={4} />}
        {categories.error ? <ErrorNote onRetry={categories.reload} /> : null}
        <div className={`choice-list ${tap.pending ? 'is-pending' : ''}`} role="group" aria-label={t.categoryTitle}>
          {categories.data?.map((category) => (
            <ChoiceCard
              key={category.id}
              title={pick(category.title)}
              icon={<Icon name={category.icon} />}
              selected={state.categoryId === category.id}
              busy={tap.pending === category.id}
              onClick={() => tap.run(category.id, () => dispatch({ type: 'select-category', categoryId: category.id }))}
            />
          ))}
        </div>
        <InfoNote icon={<CircleHelp size={15} />}>{t.keepChoiceNote}</InfoNote>
      </Page>
    </>
  );
}

export function IssueScreen() {
  const { catalog } = useServices();
  const { state, dispatch } = useFlow();
  const { t, pick } = useI18n();
  const { service, category } = useSelection();
  const issues = useAsync(
    () => catalog.listIssues(state.service!, state.categoryId!),
    [catalog, state.service, state.categoryId],
  );
  const tap = usePendingAction();

  const groups = groupIssues(issues.data ?? []);

  return (
    <>
      <AppHeader progress={3} />
      <Page actions={<BackButton />}>
        <Breadcrumb items={[service, category].filter(Boolean).map((x) => pick(x!.title))} />
        <PageHeading title={t.issueTitle} intro={t.chooseIntro} />
        {issues.loading && !issues.data && <Loading rows={4} />}
        {issues.error ? <ErrorNote onRetry={issues.reload} /> : null}
        {groups.map(({ key, heading, items }) => (
          <Fragment key={key}>
            {heading && <h2 className="group-heading">{pick(heading)}</h2>}
            <div className={`choice-list ${tap.pending ? 'is-pending' : ''}`} role="group" aria-label={heading ? pick(heading) : t.issueTitle}>
              {items.map((issue) => (
                <ChoiceCard
                  key={issue.id}
                  title={pick(issue.title)}
                  detail={pick(issue.detail)}
                  icon={<Icon name={issue.icon} />}
                  selected={state.issueId === issue.id}
                  busy={tap.pending === issue.id}
              onClick={() => tap.run(issue.id, () => dispatch({ type: 'select-issue', issueId: issue.id }))}
                />
              ))}
            </div>
          </Fragment>
        ))}
        {groups.length <= 1 && <InfoNote icon={<CircleHelp size={15} />}>{t.keepChoiceNote}</InfoNote>}
      </Page>
    </>
  );
}

function groupIssues(issues: Issue[]) {
  const groups: { key: string; heading?: Issue['group']; items: Issue[] }[] = [];
  for (const issue of issues) {
    const key = issue.group?.en ?? '';
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(issue);
    else groups.push({ key, heading: issue.group, items: [issue] });
  }
  return groups;
}

export function BackButton({ label }: { label?: string }) {
  const { dispatch } = useFlow();
  const { t } = useI18n();
  return (
    <Button variant="quiet" size="sm" onClick={() => dispatch({ type: 'back' })}>
      <BackArrow />
      {label ?? t.back}
    </Button>
  );
}
