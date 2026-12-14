import { act, render, renderHook, screen } from '@testing-library/react';
import { I18nProvider } from '@/i18n/I18nProvider';
import { Dialog, Loading } from '@/ui/components';
import { prefersReducedMotion, useCountUp, useDirection } from '@/ui/motion';

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
}

describe('motion', () => {
  it('reads prefers-reduced-motion', () => {
    mockReducedMotion(true);
    expect(prefersReducedMotion()).toBe(true);
    mockReducedMotion(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it('shows the final number straight away with reduced motion', () => {
    mockReducedMotion(true);
    const { result } = renderHook(() => useCountUp(48.25));
    expect(result.current).toBe(48.25);
  });

  it('reports the direction of travel', () => {
    const { result, rerender } = renderHook(({ pos }) => useDirection(pos), { initialProps: { pos: 2 } });
    expect(result.current).toBe('none');
    rerender({ pos: 3 });
    expect(result.current).toBe('forward');
    rerender({ pos: 1 });
    expect(result.current).toBe('back');
  });

  it('keeps a loading status for screen readers on skeleton placeholders', () => {
    render(
      <I18nProvider locale="en">
        <Loading rows={3} />
      </I18nProvider>,
    );
    expect(screen.getByRole('status').textContent).toContain('Loading');
    expect(document.querySelectorAll('.skeleton-card')).toHaveLength(3);
  });

  it('animates a dialog out before removing it', () => {
    mockReducedMotion(false);
    vi.useFakeTimers();
    const ui = (open: boolean) => (
      <I18nProvider locale="en">
        <Dialog open={open} title="Check" onClose={() => {}}>
          <p>Body</p>
        </Dialog>
      </I18nProvider>
    );
    const { rerender } = render(ui(true));
    rerender(ui(false));
    expect(document.querySelector('.overlay.is-closing')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(document.querySelector('.overlay')).toBeNull();
    vi.useRealTimers();
  });
});
