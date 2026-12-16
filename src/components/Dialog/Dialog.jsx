/**
 * Dialog: modal on desktop, bottom sheet on mobile.
 * Figma: "page template - sheet" (453:46574) and the "sheet" instances (915:126270) used for
 * mobile metric editing; "overlay" (915:126287) for the desktop scrim.
 *
 * Built on the native <dialog> + showModal(): focus is trapped, the page behind is inert,
 * and Escape closes it. Focus returns to whatever opened it.
 * Motion: slides up (< 768px) or fades/scales in (>= 768px); fade only with reduced motion.
 *
 * Props: open, onClose, title (required, used as the accessible name), description,
 *        children (body), actions (footer node), size 'small' | 'medium'
 */
import { useEffect, useId, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Icon from '../Icon/Icon';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import './Dialog.css';

function DialogInner({ onClose, title, description, children, actions, size }) {
  const ref = useRef(null);
  const titleId = useId();
  const descId = useId();
  const reduce = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 768px)');

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    return () => {
      if (dialog?.open) dialog.close();
      opener?.focus?.();
    };
  }, []);

  const panel = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : desktop
      ? {
          initial: { opacity: 0, scale: 0.96 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 0.98 },
        }
      : { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } };

  return (
    <motion.dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      // Esc fires "cancel": route it through onClose so React state stays in charge.
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <motion.div
        className="dialog__scrim"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        className={`dialog__panel dialog__panel--${size}`}
        {...panel}
        transition={{ duration: desktop ? 0.22 : 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="dialog__grabber" aria-hidden="true" />
        <div className="dialog__head">
          <h2 id={titleId} className="dialog__title">
            {title}
          </h2>
          <button type="button" className="dialog__close" onClick={onClose} aria-label="Close">
            <Icon name="xmark" />
          </button>
        </div>
        {description && (
          <p id={descId} className="dialog__desc">
            {description}
          </p>
        )}
        {children && <div className="dialog__body">{children}</div>}
        {actions && <div className="dialog__actions">{actions}</div>}
      </motion.div>
    </motion.dialog>
  );
}

export default function Dialog({ open, size = 'small', ...props }) {
  return <AnimatePresence>{open && <DialogInner size={size} {...props} />}</AnimatePresence>;
}
