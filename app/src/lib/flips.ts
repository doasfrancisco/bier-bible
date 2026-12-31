import { useOutletContext } from "react-router";

export type Flips = { flipped: string[]; flip: (id: string) => void };

export const useFlips = () => useOutletContext<Flips>();
