import React from "react";
import { createRoot } from "react-dom/client";
import "/src/styles.css";
import { AcademyLearningCases } from "/src/app/academia/Q2LearningCase.tsx";

createRoot(document.getElementById("academia-preview")).render(
  <><h1 className="mb-4 font-serif text-2xl">Academia Viva 2.0</h1><AcademyLearningCases /></>
);
