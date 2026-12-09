import { MotionConfig } from "framer-motion";
import { Suspense, lazy } from "react";
import { Route, Switch } from "wouter";
import { TopNav } from "./components/TopNav";
import { LensProvider } from "./context/LensContext";
import { CyberPage } from "./pages/CyberPage";
import { HomePage } from "./pages/HomePage";
import { MusicPage } from "./pages/MusicPage";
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
        <div className="min-h-screen bg-void text-starlight">
          <TopNav />
          <Suspense fallback={<RouteFallback />}>
            <Switch>
              <Route path="/" component={HomePage} />
              <Route path="/lab" component={MemoryLabPage} />
              <Route path="/journey/:nodeId?" component={MotifJourneyPage} />
              <Route path="/visual-math" component={VisualMathPage} />
              <Route path="/music" component={MusicPage} />
              <Route path="/cyber" component={CyberPage} />
              <Route path="/vision" component={VisionPage} />
              <Route component={HomePage} />
            </Switch>
          </Suspense>
        </div>
      </LensProvider>
    </MotionConfig>
  );
}
