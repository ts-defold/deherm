import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { canonicalRegistrationRows, generate } from "../scripts/generate-script-route-availability-profiles.mjs";

const root = new URL("../", import.meta.url);
const reportPath = new URL("packages/bindings/generated/defold-script-route-availability-profiles.json", root);
const generatorInputs = {
  policy: "packages/bindings/overrides/script-route-availability-profiles.json",
  borrowed: "packages/bindings/generated/defold-script-borrowed-handle-classification.json",
  scriptIr: "packages/bindings/generated/defold-script-api-ir.json",
  registrationSurface: "packages/bindings/generated/defold-lua-registration-surface.json",
};

function run(args, options = {}) {
  return execFileSync(process.execPath, args, { cwd: root, encoding: "utf8", stdio: "pipe", ...options });
}

function stableIds(profile) {
  return profile.availableRoutes.map(({ stableId }) => stableId);
}

function availabilitySemantics(report) {
  return {
    catalogSha256: report.catalogSha256,
    registrationAudit: report.registrationAudit,
    manifestAudit: report.manifestAudit,
    handleFeatures: report.handleFeatures,
    handleProfiles: report.handleProfiles,
    features: report.features,
    profiles: report.profiles,
  };
}

test("availability profiles regenerate byte-identically from manifests and Lua registrations", async () => {
  const outputRoot = await mkdtemp(join(tmpdir(), "deherm-route-profiles-"));
  try {
    run(["scripts/generate-script-route-availability-profiles.mjs", "--out-root", outputRoot]);
    const generated = await readFile(
      join(outputRoot, "packages/bindings/generated/defold-script-route-availability-profiles.json"),
      "utf8",
    );
    assert.equal(generated, await readFile(reportPath, "utf8"));
    run(["scripts/generate-script-route-availability-profiles.mjs", "--check"]);
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});

test("the six pinned profiles are inferred from Defold manifests and cover full registered route sets", async () => {
  const report = JSON.parse(await readFile(reportPath, "utf8"));
  const expected = {
    "default-legacy-bullet": [343, 343, ["core", "box2d-v2", "bullet3d"], 11],
    "v3-bullet": [419, 417, ["core", "box2d-v3", "bullet3d"], 13],
    "legacy-no-bullet": [171, 171, ["core", "box2d-v2"], 3],
    "v3-no-bullet": [247, 245, ["core", "box2d-v3"], 5],
    "bullet-only": [198, 198, ["core", "bullet3d"], 9],
    "no-physics": [26, 26, ["core"], 1],
  };
  for (const [id, [documentedCount, availableCount, features, bits]] of Object.entries(expected)) {
    const profile = report.profiles[id];
    assert.equal(profile.documentedRouteCount, documentedCount);
    assert.equal(profile.availableRouteCount, availableCount);
    assert.deepEqual(profile.features, features);
    assert.equal(profile.runtimeHandshake.capabilityBits, bits);
    assert.equal(new Set(stableIds(profile)).size, availableCount);
    assert.deepEqual(
      stableIds(profile),
      [...stableIds(profile)].sort((left, right) => left - right),
    );
  }
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(report.features).map(([id, feature]) => [
        id,
        [feature.documentedRouteCount, feature.availableRouteCount],
      ]),
    ),
    {
      core: [26, 26],
      "box2d-v2": [145, 145],
      "box2d-v3": [221, 219],
      bullet3d: [172, 172],
    },
  );
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(report.handleFeatures).map(([id, feature]) => [
        id,
        [feature.documentedRouteCount, feature.availableRouteCount],
      ]),
    ),
    {
      core: [9, 9],
      "box2d-v2": [124, 124],
      "box2d-v3": [189, 187],
      bullet3d: [139, 139],
    },
  );
  const noPhysics = new Set(stableIds(report.profiles["no-physics"]));
  for (const profile of Object.values(report.profiles)) {
    assert([...noPhysics].every((stableId) => stableIds(profile).includes(stableId)));
  }
  const v2 = new Set(report.features["box2d-v2"].documentedRoutes.map(({ stableId }) => stableId));
  const v3 = new Set(report.features["box2d-v3"].documentedRoutes.map(({ stableId }) => stableId));
  assert.equal(new Set([...v2, ...v3]).size, 257);
  assert.deepEqual(
    report.features["box2d-v3"].unavailableRoutes.map(({ id }) => id),
    ["script:b2d.body.get_user_data", "script:b2d.body.set_user_data"],
  );
  assert.deepEqual(
    Object.fromEntries(report.manifestAudit.map(({ id, features }) => [id, features])),
    Object.fromEntries(Object.entries(report.profiles).map(([id, profile]) => [id, profile.features])),
  );
  assert(report.manifestAudit.find(({ id }) => id === "no-physics").linkedLibraries.includes("physics_null"));
  assert(report.manifestAudit.find(({ id }) => id === "v3-no-bullet").excludedLibraries.includes("BulletDynamics"));
  assert.deepEqual(report.manifestAudit.find(({ id }) => id === "bullet-only").features, ["core", "bullet3d"]);
  const v3Audit = report.registrationAudit.find(({ feature }) => feature === "box2d-v3");
  assert.equal(v3Audit.registeredFunctionCount, 233);
  assert.equal(v3Audit.registeredDocumentedRouteCount, 219);
  assert.equal(v3Audit.registrationOnlyRouteCount, 14);
  assert(v3Audit.registrationOnlyNames.every((rawName) => rawName.startsWith("b2d.shape.")));
});

test("canonical registration facts ignore formatting and private bodies and follow registration withdrawal", async () => {
  const outputRoot = await mkdtemp(join(tmpdir(), "deherm-route-profile-registration-surface-"));
  try {
    const baseline = JSON.parse(await generate(generatorInputs));
    const surface = JSON.parse(
      await readFile(new URL("packages/bindings/generated/defold-lua-registration-surface.json", root), "utf8"),
    );
    for (const target of Object.values(surface.targets)) {
      for (const row of [...target.routes, ...(target.registeredButUndeclared ?? [])]) {
        row.cFunction = `${row.cFunction}_private_rename`;
        row.registration.line += 1000;
        if (row.arity?.derived) row.arity.derived = { min: 0, max: 255, variadic: true, branchDependent: true };
        if (row.derivedArity) row.derivedArity = { min: 0, max: 255, variadic: true, branchDependent: true };
      }
      for (const row of target.commentedOutRegistrations ?? []) {
        row.cFunction = `${row.cFunction}_private_rename`;
        row.line += 1000;
        row.evidence = `/* formatting-only */ ${row.evidence}`;
      }
    }
    const formattingSurface = join(outputRoot, "formatting-surface.json");
    await writeFile(formattingSurface, `${JSON.stringify(surface, null, 2)}\n`);
    const formatting = JSON.parse(await generate({ ...generatorInputs, registrationSurface: formattingSurface }));
    assert.deepEqual(availabilitySemantics(formatting), availabilitySemantics(baseline));

    const withdrawn = structuredClone(surface);
    withdrawn.targets["defold-engine-box2d-v3"].routes = withdrawn.targets["defold-engine-box2d-v3"].routes.filter(
      ({ name }) => name !== "b2d.body.apply_force",
    );
    const withdrawnSurface = join(outputRoot, "withdrawn-surface.json");
    await writeFile(withdrawnSurface, `${JSON.stringify(withdrawn, null, 2)}\n`);
    const removed = JSON.parse(await generate({ ...generatorInputs, registrationSurface: withdrawnSurface }));
    assert.equal(
      removed.profiles["v3-no-bullet"].availableRoutes.some(({ id }) => id === "script:b2d.body.apply_force"),
      false,
    );
    assert.deepEqual(stableIds(removed.profiles["no-physics"]), stableIds(baseline.profiles["no-physics"]));
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});

test("a backend absent from a declared historical revision withdraws instead of blocking derivation", () => {
  const spec = {
    feature: "bullet3d",
    path: "upstream/defold/engine/gamesys/src/gamesys/scripts/bullet3d/script_bullet3d.cpp",
    array: "BULLET3D_FUNCTIONS",
    namespace: "bullet3d",
  };
  const surface = {
    targets: {
      "defold-engine-box2d-v3": { status: "verified", routes: [], registeredButUndeclared: [] },
    },
  };
  assert.throws(
    () => canonicalRegistrationRows(surface, spec, {}),
    /canonical registration array 'BULLET3D_FUNCTIONS' is empty or absent/,
  );
  assert.deepEqual(canonicalRegistrationRows(surface, spec, { DEHERM_DERIVED_REVISION: "0".repeat(40) }), []);
});

test("runtime capability handshake contracts are complete generated material", async () => {
  const report = JSON.parse(await readFile(reportPath, "utf8"));
  assert.deepEqual(report.handshakeContract.requiredFields, [
    "schema",
    "profileId",
    "defoldRevision",
    "capabilityBits",
    "routeCount",
    "routeSetSha256",
    "catalogSha256",
  ]);
  for (const [profileId, profile] of Object.entries(report.profiles)) {
    assert.deepEqual(Object.keys(profile.runtimeHandshake).sort(), [...report.handshakeContract.requiredFields].sort());
    assert.equal(profile.runtimeHandshake.schema, report.handshakeContract.schema);
    assert.equal(profile.runtimeHandshake.profileId, profileId);
    assert.equal(profile.runtimeHandshake.defoldRevision, report.defoldRevision);
    assert.equal(profile.runtimeHandshake.routeCount, profile.availableRouteCount);
    if (profileId === "no-physics") {
      assert.equal(
        profile.runtimeHandshake.routeSetSha256,
        report.features.core.availableRouteSetSha256,
        "no-physics handshake must be exactly the core route set",
      );
    } else {
      assert.notEqual(profile.runtimeHandshake.routeSetSha256, report.features.core.availableRouteSetSha256);
    }
    assert.equal(profile.runtimeHandshake.catalogSha256, report.catalogSha256);
  }
});

test("source hash and historical census drift preserve current source-derived profiles", async () => {
  const outputRoot = await mkdtemp(join(tmpdir(), "deherm-route-profile-drift-"));
  try {
    const policy = await readFile(
      new URL("packages/bindings/overrides/script-route-availability-profiles.json", root),
      "utf8",
    );
    const hashDriftPolicy = join(outputRoot, "hash-drift.json");
    await writeFile(hashDriftPolicy, policy.replace(/c898c4b8[a-f0-9]+/, "0".repeat(64)));
    assert.doesNotThrow(() =>
      run([
        "scripts/generate-script-route-availability-profiles.mjs",
        "--policy",
        hashDriftPolicy,
        "--out-root",
        outputRoot,
      ]),
    );

    const countDriftPolicy = join(outputRoot, "count-drift.json");
    await writeFile(countDriftPolicy, policy.replace('"box2d-v3": 187', '"box2d-v3": 188'));
    const changed = JSON.parse(await generate({ ...generatorInputs, policy: countDriftPolicy }));
    const baseline = JSON.parse(await generate(generatorInputs));
    assert.deepEqual(
      Object.fromEntries(Object.entries(changed.profiles).map(([id, profile]) => [id, stableIds(profile)])),
      Object.fromEntries(Object.entries(baseline.profiles).map(([id, profile]) => [id, stableIds(profile)])),
    );
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});
