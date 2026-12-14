import { act, fireEvent, render, screen } from '@testing-library/react';
import { App } from '@/App';
import { I18nProvider } from '@/i18n/I18nProvider';
import { createServices } from '@/services/registry';
import { ServicesProvider } from '@/services/ServicesProvider';
import { ThemeProvider } from '@/theme/ThemeProvider';

function renderApp(locale: 'en' | 'ar' = 'en') {
  const services = createServices({ mode: 'mock', mock: { speed: 0 } });
  return render(
    <ServicesProvider services={services}>
      <ThemeProvider theme="light">
        <I18nProvider locale={locale}>
          <App />
        </I18nProvider>
      </ThemeProvider>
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
    // All checks are on one page, without photos.
    expect(screen.getByText('Look at visible cables only')).toBeTruthy();
    expect(screen.getByText('Look at the router lights')).toBeTruthy();
    expect(document.querySelectorAll('.check-card img')).toHaveLength(0);
    expect(screen.getByText('steps 0 / 3 done')).toBeTruthy();
    // Numbered steps with a little more info.
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
    expect(screen.getByText('Up next')).toBeTruthy();
    expect(screen.getAllByText('4 guided steps')).toHaveLength(3);
    const start = screen.getByRole('button', { name: /Start scan/ }) as HTMLButtonElement;
    expect(start.disabled).toBe(true);
    for (const name of [/Mark as done: Check the router/, /Mark as done: Look at visible/, /Mark as done: Look at the router/]) {
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name }));
      });
    }
    expect(screen.getByText('steps 3 / 3 done')).toBeTruthy();
    expect(start.disabled).toBe(false);
    // Tapping again undoes it.
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Done · tap to undo: Look at the router/ }));
    });
    expect(screen.getByText('steps 2 / 3 done')).toBeTruthy();
  });

  it('shows guided steps with photos in a check’s details', async () => {
    renderApp();
    fireEvent.click(await screen.findByRole('button', { name: /Fiber/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Internet connection/ }));
    fireEvent.click(await screen.findByRole('button', { name: /No internet connection/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Details: Look at the router lights/ }));
    expect(await screen.findByText('Check 3 of 3')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Step by step' })).toBeTruthy();
    expect(screen.getByText('Check that the power light is on.')).toBeTruthy();
    expect(screen.getByAltText('Router with its status lights on')).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Mark as done/ }));
    });
    expect(await screen.findByText('steps 1 / 3 done')).toBeTruthy();
  });

  it('opens the next screen as soon as a choice is tapped', async () => {
    renderApp();
    fireEvent.click(await screen.findByRole('button', { name: /Fiber/ }));
    expect(screen.getByText(/Choose a service area/)).toBeTruthy();
  });

  it('toggles dark mode from the header', async () => {
    renderApp();
    expect(document.documentElement.dataset.theme).toBe('light');
    fireEvent.click(await screen.findByRole('button', { name: 'Switch to dark mode' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('renders Arabic right-to-left', async () => {
    const { container } = renderApp('ar');
    expect(await screen.findByText('كيف يمكننا مساعدتك؟')).toBeTruthy();
    expect(container.querySelector('.app')?.getAttribute('dir')).toBe('rtl');
  });
});
