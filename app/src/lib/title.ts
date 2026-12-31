import { useEffect } from "react";

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Bier Tactics` : "Bier Tactics";
  }, [title]);
}
