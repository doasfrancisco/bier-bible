import type { ReactNode } from "react";

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-[clamp(34px,3.6vw,50px)] leading-[1.04] font-bold tracking-[-.02em] text-balance">{children}</h1>;
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="mt-2 max-w-[620px] text-[21px] leading-[1.35] text-pretty">{children}</p>;
}
