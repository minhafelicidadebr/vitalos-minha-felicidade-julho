import { describe, expect, test } from "bun:test";
import { buildCloudReadinessProof } from "./cloud-readiness-proof.server";

describe("cloud readiness proof", () => {
  test("composes all current contracts into an honest readiness gate", () => {
    const proof = buildCloudReadinessProof("enterprise", "2026-06-19T12:00:00.000Z");

    expect(proof).not.toBeNull();
    expect(proof?.sensitivePayloadReturned).toBe(false);
    // A onda empresarial cobre nove pilares. Não atestar índice com lacunas.
    expect(proof?.foundation).toEqual({ passed: 4, total: 5 });
    expect(proof?.status).toBe("blocked");
    expect(proof?.productionClaimsAllowed).toBe(false);
    expect(proof?.blockers.filter((c) => c.layer === "foundation").map((c) => c.id)).toEqual([
      "foundation.pipeline_attestation",
    ]);
    // status and lovableCloudConfigured reflect the actual environment.
    expect(["demo", "cloud"]).toContain(proof?.environment ?? "");
    // Production claims are only allowed when all controls pass.
    const complete = buildCloudReadinessProof("school");
    if (complete?.status === "ready") {
      expect(complete.productionClaimsAllowed).toBe(true);
    } else {
      expect(complete?.productionClaimsAllowed).toBe(false);
    }
  });

  test("works for every registered vertical without leaking private proofs", () => {
    const enterprise = buildCloudReadinessProof("enterprise");
    const school = buildCloudReadinessProof("school");
    const serialized = JSON.stringify(enterprise);

    expect(enterprise?.foundation).toEqual({ passed: 4, total: 5 });
    expect(school?.foundation).toEqual({ passed: 5, total: 5 });
    expect(serialized).not.toContain('"answers"');
    expect(serialized).not.toContain('"events"');
    expect(serialized).not.toContain('"grants"');
    expect(serialized).not.toContain('"mean"');
  });

  test("unknown packs fail closed", () => {
    expect(buildCloudReadinessProof("unknown-pack")).toBeNull();
  });
});
