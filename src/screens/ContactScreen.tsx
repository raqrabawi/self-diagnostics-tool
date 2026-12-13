import { CalendarDays, Check, MapPin, MessageCircle, PhoneCall } from 'lucide-react';
import { useState } from 'react';
import type { SupportChannel } from '@/domain/types';
import { useFlow } from '@/features/diagnostics/FlowProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { useServices } from '@/services/ServicesProvider';
import { AppHeader, Button, ChoiceCard, ForwardArrow, Page, PageHeading } from '@/ui/components';

const CHANNELS: { id: SupportChannel; icon: typeof MessageCircle; tone: string }[] = [
  { id: 'chat', icon: MessageCircle, tone: 'mint' },
  { id: 'call', icon: PhoneCall, tone: 'sky' },
  { id: 'branches', icon: MapPin, tone: 'sage' },
  { id: 'visit', icon: CalendarDays, tone: 'teal' },
];

export function ContactScreen() {
  const { support } = useServices();
  const { state, dispatch } = useFlow();
  const { t } = useI18n();
  const [selected, setSelected] = useState<SupportChannel | null>(state.contactRequested ?? null);
  const [status, setStatus] = useState<'idle' | 'sent'>(state.contactRequested ? 'sent' : 'idle');

  const choose = async (channel: SupportChannel) => {
    setSelected(channel);
    setStatus('idle');
    const ticket = await support.createRequest({
      channel,
      service: state.service ?? 'gsm',
      issueId: state.issueId,
      resultReference: state.result?.reference,
    });
    if (ticket.url) window.open(ticket.url, '_blank', 'noopener');
    else setStatus('sent');
  };

  return (
    <>
      <AppHeader />
      <Page
        actions={
          <Button onClick={() => dispatch({ type: 'restart' })}>
            {t.startNew}
            <ForwardArrow />
          </Button>
        }
      >
        <PageHeading kicker={t.contactKicker} title={t.contactTitle} intro={t.contactIntro} />
        <hr className="divider" />
        <div className="choice-list contact-list" role="group" aria-label={t.contactTitle}>
          {CHANNELS.map(({ id, icon: ChannelIcon, tone }) => (
            <div key={id} className={`contact-tone-${tone}`}>
              <ChoiceCard
                title={t.contactChannels[id]}
                icon={<ChannelIcon size={24} strokeWidth={1.8} />}
                selected={selected === id}
                trailing={selected === id ? <Check size={18} /> : undefined}
                onClick={() => choose(id)}
              />
            </div>
          ))}
        </div>
        {status === 'sent' && (
          <p className="status-note" role="status">
            {t.contactRequested}
          </p>
        )}
      </Page>
    </>
  );
}
