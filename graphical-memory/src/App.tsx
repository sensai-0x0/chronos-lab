import { MotionConfig } from "framer-motion";
import { Route, Switch } from "wouter";
import { TopNav } from "./components/TopNav";
import { LensProvider } from "./context/LensContext";
import { CyberPage } from "./pages/CyberPage";
import { HomePage } from "./pages/HomePage";
import { MemoryLabPage } from "./pages/MemoryLabPage";
import { MotifJourneyPage } from "./pages/MotifJourneyPage";
import { MusicPage } from "./pages/MusicPage";
import { VisionPage } from "./pages/VisionPage";
import { VisualMathPage } from "./pages/VisualMathPage";

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LensProvider>
        <div className="min-h-screen bg-void text-starlight">
          <TopNav />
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
        </div>
      </LensProvider>
    </MotionConfig>
  );
}
