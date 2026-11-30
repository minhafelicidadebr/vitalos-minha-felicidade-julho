import React from "react";
import { createRoot } from "react-dom/client";
import "/src/styles.css";
import { AcademyLearningCases } from "/src/app/academia/Q2LearningCase.tsx";
import { WellbeingTv } from "/src/app/academia/WellbeingTv.tsx";

function AcademyPreview() {
  if (new URLSearchParams(window.location.search).get("view") === "bem-estar-tv") {
    return <><a href="?" className="mb-4 inline-flex min-h-11 items-center text-sm text-primary underline">Voltar à Academia</a><WellbeingTv /></>;
  }
  return <AcademyTrailPreview />;
}

function AcademyTrailPreview() {
  const [availability, setAvailability] = React.useState("available");

  return (
    <>
      <h1 className="mb-4 font-serif text-2xl">Academia Viva 2.0</h1>
      <a href="?view=bem-estar-tv" className="mb-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">Explorar Bem-Estar TV</a>
      <label className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        Simular estado da recomendação de Q1 e Q2
        <select value={availability} onChange={(event) => setAvailability(event.target.value)} className="min-h-11 max-w-full rounded-xl border border-border bg-card px-3 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          <option value="available">Leitura e referência disponíveis</option>
          <option value="insufficient-reading">Leitura insuficiente</option>
          <option value="source-unavailable">Referência indisponível</option>
          <option value="under-review">Conteúdo em revisão</option>
        </select>
      </label>
      <AcademyLearningCases recommendationAvailability={availability} />
    </>
  );
}

createRoot(document.getElementById("academia-preview")).render(<AcademyPreview />);
