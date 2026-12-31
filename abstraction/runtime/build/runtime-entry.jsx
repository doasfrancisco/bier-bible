import * as React from "react";
import * as JsxRuntime from "react/jsx-runtime";
import * as ReactDOMClient from "react-dom/client";
import * as Entries from "@/entries";
import * as Ui from "@/ui";

const MODULES = { react: React, "react/jsx-runtime": JsxRuntime, "react-dom/client": ReactDOMClient, "@/entries": Entries, "@/ui": Ui };

function Gallery() {
  return (
    <main className="gallery">
      <h1>Bier Bible runtime</h1>
      <p>{Entries.ENTRIES.length} entries, {Entries.CATEGORIES.length} categories.</p>
      <div className="gallery-grid">
        {Entries.ENTRIES.map((e) => <figure key={e.id}><figcaption>{e.title}</figcaption></figure>)}
      </div>
    </main>
  );
}

function mount({ homeRoute = "/", overrides = {} } = {}) {
  document.documentElement.lang = "en";
  const Page = overrides[homeRoute] || Gallery;
  ReactDOMClient.createRoot(document.getElementById("root")).render(<Page />);
}

window.__BIER__ = {
  mount,
  require(name) {
    if (!MODULES[name]) throw new Error(`Module not in runtime: ${name}`);
    return MODULES[name];
  },
};
