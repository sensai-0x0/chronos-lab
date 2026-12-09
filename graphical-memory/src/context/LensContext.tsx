import { createContext, useContext, useState, type ReactNode } from "react";

export type ExplanationLens = "real-life" | "mathematics";

interface LensContextValue {
  readonly lens: ExplanationLens;
  readonly setLens: (lens: ExplanationLens) => void;
}

const LensContext = createContext<LensContextValue>({
  lens: "real-life",
  setLens: () => {},
});

export function LensProvider({ children }: { readonly children: ReactNode }) {
  const [lens, setLens] = useState<ExplanationLens>("real-life");
  return <LensContext.Provider value={{ lens, setLens }}>{children}</LensContext.Provider>;
}

export function useLens(): LensContextValue {
  return useContext(LensContext);
}
