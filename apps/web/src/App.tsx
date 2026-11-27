import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider, useRouteError } from 'react-router';
import { AppShell } from '@/components/shell/AppShell';
import { HomePage } from '@/pages/HomePage';
import { LearnPage, LessonRoute } from '@/pages/LearnPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ContentLoading } from '@/components/ui/Loading';

/** Pages most visits never open load on first use, keeping the first download small. */
const PlaygroundPage = lazy(() => import('@/pages/PlaygroundPages').then((m) => ({ default: m.PlaygroundPage })));
const VisualizerPage = lazy(() => import('@/pages/PlaygroundPages').then((m) => ({ default: m.VisualizerPage })));
const PatternsPage = lazy(() => import('@/pages/PatternsPages').then((m) => ({ default: m.PatternsPage })));
const PatternPage = lazy(() => import('@/pages/PatternsPages').then((m) => ({ default: m.PatternPage })));
const PracticePage = lazy(() => import('@/pages/PracticePage').then((m) => ({ default: m.PracticePage })));
const ProblemsPage = lazy(() => import('@/pages/ProblemsPage').then((m) => ({ default: m.ProblemsPage })));
const ProblemPage = lazy(() => import('@/pages/ProblemPage').then((m) => ({ default: m.ProblemPage })));
const MockInterviewPage = lazy(() => import('@/pages/MockInterviewPage').then((m) => ({ default: m.MockInterviewPage })));
const ReferencePage = lazy(() => import('@/pages/ReferencePage').then((m) => ({ default: m.ReferencePage })));
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));

const later = (page: ReactNode) => <Suspense fallback={<ContentLoading label="Loading the page" />}>{page}</Suspense>;

/** Monaco is large, so the workspace loads only when a learner opens it. */
const WorkspacePage = lazy(() => import('@/pages/WorkspacePage'));

function RouteError() {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : 'Something went wrong while showing this page.';
  return (
    <div className="mx-auto flex max-w-[70ch] flex-col gap-3 px-4 py-16">
      <h1 className="font-display text-title-sm font-semibold text-ink">This page hit an error</h1>
      <p className="text-body text-ink">{message}</p>
      <p className="text-ui text-graphite">Reload the page to try again. Your progress and code drafts are saved in this browser.</p>
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: (
      <AppShell>
        <RouteError />
      </AppShell>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: 'learn', element: <LearnPage /> },
      { path: 'learn/:moduleId/:lessonId', element: <LessonRoute /> },
      { path: 'patterns', element: later(<PatternsPage />) },
      { path: 'patterns/:patternId', element: later(<PatternPage />) },
      { path: 'playground', element: later(<PlaygroundPage />) },
      { path: 'playground/:vizId', element: later(<VisualizerPage />) },
      { path: 'problems', element: later(<ProblemsPage />) },
      { path: 'problems/:problemId', element: later(<ProblemPage />) },
      { path: 'problems/:problemId/mock', element: later(<MockInterviewPage />) },
      { path: 'practice', element: <Navigate to="/practice/flashcards" replace /> },
      { path: 'practice/:mode', element: later(<PracticePage />) },
      {
        path: 'workspace/:exerciseId',
        element: (
          <Suspense fallback={<div className="flex h-dvh items-center justify-center text-ui text-graphite">Loading the workspace…</div>}>
            <WorkspacePage />
          </Suspense>
        ),
      },
      { path: 'reference', element: <Navigate to="/reference/glossary" replace /> },
      { path: 'reference/:page', element: later(<ReferencePage />) },
      { path: 'settings', element: later(<SettingsPage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
