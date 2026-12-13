import { act, fireEvent, render, screen } from '@testing-library/react';
import { App } from '@/App';
import { I18nProvider } from '@/i18n/I18nProvider';
import { createServices } from '@/services/registry';
import { ServicesProvider } from '@/services/ServicesProvider';

function renderApp(locale: 'en' | 'ar' = 'en') {
  const services = createServices({ mode: 'mock', mock: { speed: 0 } });
  return render(
    <ServicesProvider services={services}>
      <I18nProvider locale={locale}>
        <App />
      </I18nProvider>
    </ServicesProvider>,
  );
}

describe('App', () => {
  beforeAll(() => {
    window.scrollTo = () => {};
  });

  it('walks from service selection to the checklist', async () => {
    renderApp();
    fireEvent.click(await screen.findByRole('button', { name: /Fiber/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Internet connection/ }));
    fireEvent.click(await screen.findByRole('button', { name: /No internet connection/ }));
    expect(await screen.findByText('Check the router and modem connection')).toBeTruthy();
    expect(screen.getByText('steps 0 / 3 done')).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Mark as done/ }));
    });
    expect(screen.getByText('steps 1 / 3 done')).toBeTruthy();
  });

  it('renders Arabic right-to-left', async () => {
    const { container } = renderApp('ar');
    expect(await screen.findByText('كيف يمكننا مساعدتك؟')).toBeTruthy();
    expect(container.querySelector('.app')?.getAttribute('dir')).toBe('rtl');
  });
});
