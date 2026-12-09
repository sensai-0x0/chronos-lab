import { MotionConfig } from "framer-motion";
import { Route, Switch } from "wouter";
import { TopNav } from "./components/TopNav";
import { HomePage } from "./pages/HomePage";
import { MemoryLabPage } from "./pages/MemoryLabPage";
import { MotifJourneyPage } from "./pages/MotifJourneyPage";
import { VisionPage } from "./pages/VisionPage";
import { VisualMathPage } from "./pages/VisualMathPage";

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-void text-starlight">
        <TopNav />
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/lab" component={MemoryLabPage} />
          <Route path="/journey/:nodeId?" component={MotifJourneyPage} />
          <Route path="/visual-math" component={VisualMathPage} />
          <Route path="/vision" component={VisionPage} />
          <Route component={HomePage} />
        </Switch>
      </div>
    </MotionConfig>
  );
}
