import { MotionConfig } from "framer-motion";
import { Suspense, lazy } from "react";
import { Route, Switch } from "wouter";
import { BreadcrumbRail } from "./components/BreadcrumbRail";
import { CanvasExplainerModal } from "./components/CanvasExplainerModal";
import { EaselSheet } from "./components/EaselSheet";
import { FloatingDashboardController } from "./components/FloatingDashboardController";
import { LivingEaselBackdrop } from "./components/LivingEaselBackdrop";
import { TopNav } from "./components/TopNav";
import { LensProvider } from "./context/LensContext";
import { NavigationProvider } from "./context/NavigationContext";
import { CyberPage } from "./pages/CyberPage";
import { HomePage } from "./pages/HomePage";
import { MathLevelsPage } from "./pages/MathLevelsPage";
import { MusicPage } from "./pages/MusicPage";
import { PhilosophyPage } from "./pages/PhilosophyPage";
import { VisionPage } from "./pages/VisionPage";
import { VisualMathPage } from "./pages/VisualMathPage";

// Lazy-load heavy 3D / WebGL graph routes so initial page loads stay fast on Cloudflare Pages.
const MemoryLabPage = lazy(() =>
  import("./pages/MemoryLabPage").then((m) => ({ default: m.MemoryLabPage })),
);
const MotifJourneyPage = lazy(() =>
  import("./pages/MotifJourneyPage").then((m) => ({ default: m.MotifJourneyPage })),
);

function RouteFallback() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-void text-muted">
      <span className="font-mono text-xs text-neural">Preparing 3D observatory…</span>
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LensProvider>
        <NavigationProvider>
          <div className="relative min-h-screen bg-void text-starlight">
            <LivingEaselBackdrop />
            <TopNav />
            <BreadcrumbRail />
            <CanvasExplainerModal />
            <FloatingDashboardController />
            <Suspense fallback={<RouteFallback />}>
              <Switch>
                <Route path="/">
                  {() => (
                    <EaselSheet title="Home">
                      <HomePage />
                    </EaselSheet>
                  )}
                </Route>
                <Route path="/lab" component={MemoryLabPage} />
                <Route path="/journey/:nodeId?" component={MotifJourneyPage} />
                <Route path="/visual-math">
                  {() => (
                    <EaselSheet title="Visual Math">
                      <VisualMathPage />
                    </EaselSheet>
                  )}
                </Route>
                <Route path="/mathematics/levels">
                  {() => (
                    <EaselSheet title="Mathematics by Level">
                      <MathLevelsPage />
                    </EaselSheet>
                  )}
                </Route>
                <Route path="/music">
                  {() => (
                    <EaselSheet title="Music">
                      <MusicPage />
                    </EaselSheet>
                  )}
                </Route>
                <Route path="/cyber">
                  {() => (
                    <EaselSheet title="Cyber">
                      <CyberPage />
                    </EaselSheet>
                  )}
                </Route>
                <Route path="/philosophy">
                  {() => (
                    <EaselSheet title="Philosophy">
                      <PhilosophyPage />
                    </EaselSheet>
                  )}
                </Route>
                <Route path="/vision">
                  {() => (
                    <EaselSheet title="Vision">
                      <VisionPage />
                    </EaselSheet>
                  )}
                </Route>
                <Route>
                  {() => (
                    <EaselSheet title="Home">
                      <HomePage />
                    </EaselSheet>
                  )}
                </Route>
              </Switch>
            </Suspense>
          </div>
        </NavigationProvider>
      </LensProvider>
    </MotionConfig>
  );
}
