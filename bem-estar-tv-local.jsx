import React from "react";
import { createRoot } from "react-dom/client";
import "/src/styles.css";
import { A11yProvider } from "/src/app/shell/A11yProvider.tsx";
import { TalkLearningStudio } from "/src/app/bem-estar-tv/TalkLearningStudio.tsx";
import { TED_TALKS, UI } from "/src/domain/bem-estar-tv/learning-content.ts";

function Preview() {
  const initial = new URLSearchParams(location.search).get("episodio") || "ted-045";
  const [id, setId] = React.useState(initial);
  return (
    <>
      <h1 className="mb-4 font-serif text-2xl">Bem-Estar TV</h1>
      <label className="mb-6 flex flex-col gap-2 text-sm">
        {UI.pickTalk}
        <select value={id} onChange={(e) => setId(e.target.value)} className="min-h-11 max-w-full rounded-xl border border-border bg-card px-3">
          {TED_TALKS.map((t) => <option key={t.id} value={t.id}>{t.title} — {t.speaker}</option>)}
        </select>
      </label>
      <TalkLearningStudio talkId={id} />
    </>
  );
}
createRoot(document.getElementById("btv-preview")).render(<A11yProvider><Preview /></A11yProvider>);
