/** SitePage: wraps every website page except the front page. Sets the tab title. */
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function SitePage({ title, children }) {
  useDocumentTitle(title);
  return <div className="site-page">{children}</div>;
}
