import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "wouter";

export interface BreadcrumbNode {
  readonly id: string;
  readonly label: string;
  readonly depth: number;
  readonly onActivate?: () => void;
}

const ROUTE_LABELS: Readonly<Record<string, string>> = {
  "/": "Home",
  "/lab": "Memory Lab",
  "/journey": "300 Years",
  "/visual-math": "Visual Math",
  "/music": "Music",
  "/cyber": "Cyber",
  "/adventure": "Adventure",
  "/philosophy": "Philosophy",
  "/vision": "Vision",
  "/mathematics/levels": "Math by Level",
};

export function routeRootForLocation(location: string): { readonly href: string; readonly label: string } {
  if (location === "/") return { href: "/", label: "Home" };
  if (location === "/mathematics/levels") {
    return { href: "/mathematics/levels", label: "Math by Level" };
  }
  const prefix = `/${location.split("/").filter(Boolean)[0] ?? ""}`;
  return {
    href: prefix,
    label: ROUTE_LABELS[prefix] ?? "Observatory",
  };
}

/** Pure helper building a deterministic depth-indexed breadcrumb trail (0 = Root, 1 = Section, 2+ = Sub-states). */
export function buildBreadcrumbTrail(
  location: string,
  subNodes: readonly Omit<BreadcrumbNode, "depth">[],
  navigate: (href: string) => void,
  clearSubTrail: () => void,
): readonly BreadcrumbNode[] {
  const trail: BreadcrumbNode[] = [
    {
      id: "root",
      label: "Chronos Lab",
      depth: 0,
      onActivate: () => {
        clearSubTrail();
        navigate("/");
      },
    },
  ];

  const root = routeRootForLocation(location);
  if (root.href !== "/") {
    trail.push({
      id: `route-${root.href}`,
      label: root.label,
      depth: 1,
      onActivate: () => {
        clearSubTrail();
        navigate(root.href);
      },
    });
  }

  subNodes.forEach((node, idx) => {
    trail.push({
      ...node,
      depth: trail.length + idx - idx, // sequential depth from current length
    });
  });

  return trail;
}

interface NavigationContextValue {
  readonly trail: readonly BreadcrumbNode[];
  readonly setSubTrail: (nodes: readonly Omit<BreadcrumbNode, "depth">[]) => void;
  readonly focusMode: boolean;
  readonly setFocusMode: (focused: boolean) => void;
}

const NavigationContext = createContext<NavigationContextValue>({
  trail: [],
  setSubTrail: () => {},
  focusMode: false,
  setFocusMode: () => {},
});

export function NavigationProvider({ children }: { readonly children: ReactNode }) {
  const [location, navigate] = useLocation();
  const [subNodes, setSubNodes] = useState<readonly Omit<BreadcrumbNode, "depth">[]>([]);
  const [focusMode, setFocusMode] = useState(false);

  const clearSubTrail = useCallback(() => {
    setSubNodes([]);
    setFocusMode(false);
  }, []);
  const setSubTrail = useCallback((nodes: readonly Omit<BreadcrumbNode, "depth">[]) => {
    setSubNodes(nodes);
  }, []);

  const trail = useMemo(
    () => buildBreadcrumbTrail(location, subNodes, navigate, clearSubTrail),
    [location, subNodes, navigate, clearSubTrail],
  );

  return (
    <NavigationContext.Provider value={{ trail, setSubTrail, focusMode, setFocusMode }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigationDepth(): NavigationContextValue {
  return useContext(NavigationContext);
}
