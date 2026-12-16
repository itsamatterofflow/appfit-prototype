/**
 * Sheet: side sheet on desktop, full-screen sheet on phones.
 * Figma: "new metric - *" (915:256744 family): a 661px panel on the right over the dimmed
 * page ("overlay", 915:126287), title + "Cancel" text button; mobile "sheet" (915:126270)
 * slides up and fills the screen.
 *
 * Native <dialog> + showModal(): focus is trapped, the page behind is inert, Escape closes.
 * Motion: slides in from the right (desktop) or bottom (mobile); fade with reduced motion.
 *
 * Props: title (required), onClose, children, footer (node pinned to the bottom),
 *        closeLabel (default "Cancel")
 */
import { useEffect, useId, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import Button from '../Button/Button';
import './Sheet.css';

export default function Sheet({ title, onClose, children, footer, closeLabel = 'Cancel' }) {
  const ref = useRef(null);
  const titleId = useId();
  const reduce = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 768px)');

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    // Start at the title, not the first field, so screen readers announce the sheet.
    dialog?.querySelector('[data-sheet-title]')?.focus();
    return () => {
      if (dialog?.open) dialog.close();
      opener?.focus?.();
    };
  }, []);

  const panel = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
    : desktop
      ? { initial: { x: '100%' }, animate: { x: 0 } }
      : { initial: { y: '100%' }, animate: { y: 0 } };

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <motion.div
        className="sheet__scrim"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      />
      <motion.div
        className="sheet__panel"
        {...panel}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="sheet__head">
          <h2 id={titleId} className="sheet__title" tabIndex={-1} data-sheet-title>
            {title}
          </h2>
          <Button variant="text" size="medium" onClick={onClose}>
            {closeLabel}
          </Button>
        </div>
        <div className="sheet__body">{children}</div>
        {footer && <div className="sheet__footer">{footer}</div>}
      </motion.div>
    </dialog>
  );
}
