import { Navigate, Route, Routes } from "react-router";
import { Layout } from "@/components/layout";
import { Home } from "@/pages/home";
import { RecipePage } from "@/pages/recipe";
import { TacticsPage } from "@/pages/tactics";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="recipe/:id" element={<RecipePage />} />
        <Route path="tactics/:id" element={<TacticsPage />} />
        <Route path="tactic/:card" element={<TacticsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
