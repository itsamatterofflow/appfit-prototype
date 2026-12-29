/**
 * App root: providers, splash, routes and the demo timeline panel.
 *
 * Provider order matters: Theme (no deps) > Toast > Auth > Timeline (reads Auth).
 * MotionConfig reducedMotion="user" makes every Motion animation honor the OS setting.
 */
import { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router';
import { MotionConfig } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { TimelineProvider } from './context/TimelineContext';
import { ToastProvider } from './components/Toast/ToastContext';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
import Splash from './components/Splash/Splash';
import DemoTimeline from './components/DemoTimeline/DemoTimeline';
import Analytics from './components/Analytics/Analytics';
import AppRoutes from './routes';

const SPLASH_MS = 1000;

export default function App() {
  // Short branded splash on start; the app renders underneath meanwhile.
  // The website is a normal web page, so it skips the splash.
  const [splash, setSplash] = useState(() => window.location.pathname !== import.meta.env.BASE_URL);
  useEffect(() => {
    const t = setTimeout(() => setSplash(false), SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <TimelineProvider>
              <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
                <ErrorBoundary>
                  <AppRoutes />
                </ErrorBoundary>
                <DemoTimeline />
                <Analytics />
              </BrowserRouter>
            </TimelineProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
      <Splash visible={splash} />
    </MotionConfig>
  );
}
