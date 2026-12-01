import { createServerFn } from "@tanstack/react-start";
import {
  defaultWaveAccessDeps,
  getWaveInput,
  handleGetWave,
  handleListWaves,
  handleTransitionWave,
  listWavesInput,
  transitionWaveInput,
} from "../survey/wave-lifecycle-access.server";

// Modelo de confiança (P0-04): nenhuma função aceita papel nem organização do cliente. O chamador
// manda o access_token da própria sessão; o servidor resolve quem é, de que organização e com que
// papel (authorize.server), e é esse papel — nunca um `actorRole` do payload — que vai à trilha.
// Sem token só existe a leitura de DEMONSTRAÇÃO (estado de exemplo); transição exige sessão de admin.

/** Resolve o ciclo de vida de uma onda. Chamado no loader da tela de gestão. */
export const getWaveLifecycle = createServerFn({ method: "GET" })
  .inputValidator(getWaveInput)
  .handler(async ({ data }) => handleGetWave(data, await defaultWaveAccessDeps()));

/** Lista os ciclos de vida das ondas do pack (painel do gestor). Com sessão, o pack é o da organização. */
export const listPackWaveLifecycles = createServerFn({ method: "GET" })
  .inputValidator(listWavesInput)
  .handler(async ({ data }) => handleListWaves(data, await defaultWaveAccessDeps()));

/**
 * Aplica uma transição do gestor (publish/open/seal/archive/cancel). Exige sessão de papel
 * administrativo da organização e que a onda pertença ao pack dela. `seal` compõe o capsule da onda
 * e o sela honestamente sob k-anon.
 */
export const transitionWave = createServerFn({ method: "POST" })
  .inputValidator(transitionWaveInput)
  .handler(async ({ data }) => handleTransitionWave(data, await defaultWaveAccessDeps()));
