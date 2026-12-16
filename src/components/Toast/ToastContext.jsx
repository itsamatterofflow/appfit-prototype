/**
 * Toasts: short confirmation after an action ("Metric saved", "Connected to Amplitude").
 * Not in the Figma file; styled from the success/error message tokens.
 *
 * The viewport is an always-mounted aria-live="polite" region, so screen readers announce
 * each toast. Toasts auto-dismiss after 4s, pause on hover/focus, and can be closed.
 *
 * Usage: const toast = useToast(); toast.success('Saved'); toast.error('Could not save');
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Icon from '../Icon/Icon';
import './Toast.css';

const ToastContext = createContext(null);
const DURATION = 4000;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());
  const reduce = useReducedMotion();

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const schedule = useCallback(
    (id) =>
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), DURATION),
      ),
    [dismiss],
  );

  const push = useCallback(
    (tone, message) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((t) => [...t.slice(-2), { id, tone, message }]); // keep at most 3
      schedule(id);
      return id;
    },
    [schedule],
  );

  const api = useMemo(
    () => ({
      success: (m) => push('success', m),
      error: (m) => push('error', m),
      info: (m) => push('info', m),
      dismiss,
    }),
    [push, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-relevant="additions">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout={!reduce}
              className={`toast toast--${t.tone}`}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => clearTimeout(timers.current.get(t.id))}
              onMouseLeave={() => schedule(t.id)}
              onFocus={() => clearTimeout(timers.current.get(t.id))}
              onBlur={() => schedule(t.id)}
            >
              <Icon
                name={
                  t.tone === 'error'
                    ? 'triangle-exclamation'
                    : t.tone === 'success'
                      ? 'circle-check'
                      : 'circle-info'
                }
              />
              <span className="toast__message">{t.message}</span>
              <button
                type="button"
                className="toast__close"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
              >
                <Icon name="xmark" size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
