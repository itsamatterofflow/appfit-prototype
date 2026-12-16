/** Set the browser tab title: "Metrics · AppFit". */
import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · AppFit` : 'AppFit';
  }, [title]);
}
