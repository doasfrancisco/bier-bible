import { Navigate, useParams } from "react-router";
import { Lead, PageTitle } from "@/components/heading";
import { TacticCard, cardGrid } from "@/components/tactic-card";
import { byId } from "@/content/entries";
import { RECIPES } from "@/content/recipes";
import { useTitle } from "@/lib/title";

export function RecipePage() {
  const { id } = useParams();
  const recipe = RECIPES.find((r) => r.id === id);
  useTitle(recipe?.title);
  if (!recipe) return <Navigate to="/" replace />;
  return (
    <section>
      <PageTitle>{recipe.title}</PageTitle>
      <Lead>{recipe.lead} Take these five in order.</Lead>
      <ol className={cardGrid}>
        {recipe.steps.map((step, i) => (
          <li key={step} className="flex flex-col">
            <p data-slot="step" className="px-1.5 pb-2 text-[30px] leading-none font-bold">{i + 1}</p>
            <TacticCard entry={byId[step]} className="flex-1" />
          </li>
        ))}
      </ol>
    </section>
  );
}
