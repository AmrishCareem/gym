import { useEffect } from 'react';

let openModalCount = 0;

/**
 * Registers Escape-key dismissal and prevents background body scrolling while a modal is open.
 */
export function useModalEscape(onClose: () => void, active = true): void {
  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    openModalCount += 1;
    if (openModalCount === 1) {
      document.documentElement.classList.add('modal-open');
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        document.documentElement.classList.remove('modal-open');
      }
    };
  }, [active, onClose]);
}
