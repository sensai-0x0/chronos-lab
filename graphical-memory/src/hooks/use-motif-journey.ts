import { useEffect, useState } from "react";
import { parseJourney } from "../journey/schema";
import type { MotifJourney } from "../journey/types";

export const MOTIF_JOURNEY_URL = `${import.meta.env.BASE_URL}data/motif-journey.json`;

export type JourneyState =
  | { readonly status: "loading" }
  | { readonly status: "ready"; readonly journey: MotifJourney }
  | { readonly status: "error"; readonly message: string };

let cached: Promise<MotifJourney> | null = null;

/** Fetches and validates the journey once per page load; later mounts reuse the result. */
export function loadMotifJourney(url: string = MOTIF_JOURNEY_URL): Promise<MotifJourney> {
  if (!cached) {
    cached = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load the journey (${response.status})`);
        return response.json() as Promise<unknown>;
      })
      .then(parseJourney)
      .catch((error: unknown) => {
        cached = null;
        throw error;
      });
  }
  return cached;
}

export function useMotifJourney(): JourneyState {
  const [state, setState] = useState<JourneyState>({ status: "loading" });
  useEffect(() => {
    let active = true;
    loadMotifJourney().then(
      (journey) => active && setState({ status: "ready", journey }),
      (error: unknown) => active && setState({ status: "error", message: error instanceof Error ? error.message : String(error) }),
    );
    return () => {
      active = false;
    };
  }, []);
  return state;
}
