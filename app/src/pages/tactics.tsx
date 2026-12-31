import { Navigate, useParams } from "react-router";
import { PageTitle } from "@/components/heading";
import { TacticCard, cardGrid } from "@/components/tactic-card";
import { ENTRIES, byId, catById } from "@/content/entries";
import { useTitle } from "@/lib/title";

export function TacticsPage() {
  const { id, card } = useParams();
  const cat = catById[card ? byId[card]?.cat : (id ?? "")];
  useTitle(cat && `${cat.name} tactics`);
  if (!cat && id !== "all") return <Navigate to="/" replace />;
  const list = cat ? ENTRIES.filter((e) => e.cat === cat.id) : ENTRIES;
  return (
    <section>
      <PageTitle>{cat ? cat.ask : `All ${ENTRIES.length} tactics`}</PageTitle>
      <div className={cardGrid}>{list.map((e) => <TacticCard key={e.id} entry={e} found={e.id === card} />)}</div>
    </section>
  );
}
