import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { componentDocumentKind, componentDocumentKinds, componentPropertySupport } from "../src/component-documents.ts";

import {
  findPropertyDeclarationAnchors,
  formatSnapshotValue,
  liveValueHints,
  liveValueLenses,
  parseInspectorStateDescriptor,
  pollInspectorState,
  propertyDefaultHints,
  propertyValueHints,
  type DevState,
  type InspectorStateDescriptor,
} from "../src/live-values.ts";

const projectRoot = path.resolve("/work/game");
const playerDocument = path.join(projectRoot, "main", "player.script.ts");

const descriptor: InspectorStateDescriptor = {
  sessionId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
  projectRoot,
  stateUrl: "http://127.0.0.1:9333/deherm/dev/v1/snapshot",
  authToken: "a".repeat(43),
};

test("inspector state discovery accepts only the matching project and authenticated loopback endpoint", () => {
  assert.deepEqual(
    parseInspectorStateDescriptor(
      {
        schemaVersion: 1,
        kind: "deherm-inspector-session",
        ...descriptor,
      },
      projectRoot,
    ),
    descriptor,
  );
  assert.equal(
    parseInspectorStateDescriptor(
      {
        schemaVersion: 1,
        kind: "deherm-inspector-session",
        ...descriptor,
        stateUrl: "https://example.com/deherm/dev/v1/snapshot",
      },
      projectRoot,
    ),
    undefined,
  );
  assert.equal(
    parseInspectorStateDescriptor(
      {
        schemaVersion: 1,
        kind: "deherm-inspector-session",
        ...descriptor,
        projectRoot: "/work/other",
      },
      projectRoot,
    ),
    undefined,
  );
  assert.equal(
    parseInspectorStateDescriptor(
      {
        schemaVersion: 1,
        kind: "deherm-inspector-session",
        ...descriptor,
        authToken: "weak",
      },
      projectRoot,
    ),
    undefined,
  );
});

test("state polling sends bearer and ETag headers without caching", async () => {
  const calls: Array<{ input: string; init?: RequestInit }> = [];
  const state = { schemaVersion: 1, kind: "deherm-dev-state", modelVersion: 4, targets: [] };
  const updated = await pollInspectorState({
    descriptor,
    etag: '"old"',
    fetchState: async (input, init) => {
      calls.push({ input: String(input), init });
      return new Response(JSON.stringify(state), {
        status: 200,
        headers: { "content-type": "application/json", etag: '"new"' },
      });
    },
  });
  assert.deepEqual(updated, { kind: "updated", state, etag: '"new"' });
  assert.equal(calls[0].input, descriptor.stateUrl);
  assert.equal(new Headers(calls[0].init?.headers).get("authorization"), `Bearer ${descriptor.authToken}`);
  assert.equal(new Headers(calls[0].init?.headers).get("if-none-match"), '"old"');
  assert.equal(calls[0].init?.cache, "no-store");
  assert.equal(calls[0].init?.redirect, "error");

  assert.deepEqual(
    await pollInspectorState({
      descriptor,
      etag: '"new"',
      fetchState: async () => new Response(null, { status: 304, headers: { etag: '"new"' } }),
    }),
    { kind: "unchanged", etag: '"new"' },
  );

  await assert.rejects(
    () =>
      pollInspectorState({
        descriptor,
        fetchState: async () =>
          new Response("{}", {
            status: 200,
            headers: { "content-length": String(2 * 1024 * 1024 + 1) },
          }),
      }),
    /exceeds the 2 MiB limit/u,
  );
});

function fixtureState(sampledAt = 10_000): DevState {
  return {
    schemaVersion: 1,
    kind: "deherm-dev-state",
    modelVersion: 7,
    targets: [
      {
        id: "local-engine",
        status: "connected",
        connectionEpoch: 2,
        componentSnapshot: {
          sampledAt,
          instances: [
            {
              componentId: "raw-must-not-render",
              properties: [],
            },
          ],
        },
        instances: [
          {
            instanceId: { slot: 3, generation: 1 },
            componentId: "player",
            source: "main/player.script.ts",
            schemaStatus: "current",
            properties: [
              { name: "health", value: { kind: "number", value: 100 } },
              { name: "label", value: { kind: "string", value: "ready" } },
            ],
          },
          {
            componentId: "old-player",
            source: "main/player.script.ts",
            schemaStatus: "stale",
            properties: [{ name: "health", value: { kind: "number", value: -1 } }],
          },
          {
            componentId: "other",
            source: "main/other.script.ts",
            schemaStatus: "current",
            properties: [],
          },
        ],
      },
    ],
  };
}

test("live lenses consume only server-enriched current schemas for the exact authored source", () => {
  assert.deepEqual(
    liveValueLenses({
      state: fixtureState(),
      projectRoot,
      documentPath: playerDocument,
      now: 10_500,
    }),
    [
      {
        targetId: "local-engine",
        componentId: "player",
        title: '$(pulse) local-engine · player [3:1] · health=100, label="ready"',
        navigation: {
          projectRoot,
          documentPath: playerDocument,
        },
      },
    ],
  );
  assert.deepEqual(
    liveValueLenses({
      state: fixtureState(),
      projectRoot,
      documentPath: path.join(projectRoot, "main", "player.ts"),
      now: 10_500,
    }),
    [],
  );
});

test("live hints project each authenticated runtime value onto its authored property", () => {
  assert.deepEqual(
    liveValueHints({
      state: fixtureState(),
      projectRoot,
      documentPath: playerDocument,
      now: 10_500,
    }),
    [
      {
        propertyName: "health",
        instanceCount: 1,
        label: "= 100",
        tooltip: "local-engine · player [3:1] · health=100",
      },
      {
        propertyName: "label",
        instanceCount: 1,
        label: '= "ready"',
        tooltip: 'local-engine · player [3:1] · label="ready"',
      },
    ],
  );
});

test("property anchors match property factory declarations and ignore comments, strings, and type fields", () => {
  const source = [
    "interface Self { health: number; label: string }",
    "// health: property.number(999)",
    "const decoy = 'label: property.string(\"wrong\")';",
    "const pattern = /health: property.number/;",
    "export default defineComponent({",
    "  properties: {",
    "    health: property.number(100),",
    "    label:",
    '      property.string("ready"),',
    "  },",
    "});",
  ].join("\n");
  assert.deepEqual(findPropertyDeclarationAnchors(source, new Set(["health", "label"])), [
    { propertyName: "health", line: 6 },
    { propertyName: "label", line: 7 },
  ]);
});

test("literal property defaults are always available without a running engine", () => {
  const source = [
    "// ignored: property.number(99)",
    "export default defineComponent({",
    "  properties: {",
    "    players: property.number(8),",
    "    enabled: property.boolean(true),",
    '    title: property.string("War Battles"),',
    '    fire: property.hash("#fire"),',
    "    origin: property.vector3(0, -1, 2.5),",
    "    dynamic: property.number(getDefault()),",
    "  },",
    "});",
  ].join("\n");
  assert.deepEqual(propertyDefaultHints(source), [
    {
      propertyName: "players",
      line: 3,
      label: "= 8",
      tooltip: "Default value from property.number(...)",
    },
    {
      propertyName: "enabled",
      line: 4,
      label: "= true",
      tooltip: "Default value from property.boolean(...)",
    },
    {
      propertyName: "title",
      line: 5,
      label: '= "War Battles"',
      tooltip: "Default value from property.string(...)",
    },
    {
      propertyName: "fire",
      line: 6,
      label: "= #fire",
      tooltip: "Default value from property.hash(...)",
    },
    {
      propertyName: "origin",
      line: 7,
      label: "= (0, -1, 2.5)",
      tooltip: "Default value from property.vector3(...)",
    },
  ]);
});

test("class-authored components keep property inlays and live-value navigation on the same source", () => {
  const source = [
    'import { component, property, ScriptComponent } from "@deherm/project";',
    "class Player extends ScriptComponent {",
    "  static readonly properties = {",
    "    health: property.number(100),",
    '    label: property.string("ready"),',
    "  } as const;",
    "  declare health: number;",
    "  declare label: string;",
    "  update(_dt: number): void {}",
    "}",
    "export default component(Player);",
  ].join("\n");
  assert.deepEqual(findPropertyDeclarationAnchors(source, new Set(["health", "label"])), [
    { propertyName: "health", line: 3 },
    { propertyName: "label", line: 4 },
  ]);
  assert.deepEqual(
    propertyDefaultHints(source).map(({ propertyName, line, label }) => ({ propertyName, line, label })),
    [
      { propertyName: "health", line: 3, label: "= 100" },
      { propertyName: "label", line: 4, label: '= "ready"' },
    ],
  );
  assert.deepEqual(
    liveValueHints({ state: fixtureState(), projectRoot, documentPath: playerDocument, now: 10_500 }).map(
      ({ propertyName, label }) => ({ propertyName, label }),
    ),
    [
      { propertyName: "health", label: "= 100" },
      { propertyName: "label", label: '= "ready"' },
    ],
  );
  assert.equal(
    liveValueLenses({ state: fixtureState(), projectRoot, documentPath: playerDocument, now: 10_500 }).length,
    1,
  );
});

test("raw component snapshot rows are never joined locally even if they mimic enrichment fields", () => {
  const state = fixtureState();
  const target = state.targets[0] as {
    instances?: unknown;
    componentSnapshot: { instances: unknown[] };
  };
  target.instances = undefined;
  target.componentSnapshot.instances = [
    {
      componentId: "forged",
      source: "main/player.script.ts",
      schemaStatus: "current",
      properties: [{ name: "health", value: { kind: "number", value: 999 } }],
    },
  ];
  assert.deepEqual(
    liveValueLenses({
      state,
      projectRoot: "/work/game",
      documentPath: "/work/game/main/player.script.ts",
      now: 10_500,
    }),
    [],
  );
});

test("live lenses clear disconnected and aged snapshots instead of retaining stale values", () => {
  const disconnected = fixtureState();
  (disconnected.targets[0] as { status: string }).status = "disconnected";
  assert.deepEqual(
    liveValueLenses({
      state: disconnected,
      projectRoot: "/work/game",
      documentPath: "/work/game/main/player.script.ts",
      now: 10_500,
    }),
    [],
  );
  assert.deepEqual(
    liveValueLenses({
      state: fixtureState(),
      projectRoot: "/work/game",
      documentPath: "/work/game/main/player.script.ts",
      now: 20_000,
    }),
    [],
  );
});

test("snapshot values render bounded scalar, vector, URL, and unavailable forms", () => {
  assert.equal(formatSnapshotValue({ kind: "nil" }), "nil");
  assert.equal(formatSnapshotValue({ kind: "vector3", value: [1, 2, 3] }), "(1, 2, 3)");
  assert.equal(
    formatSnapshotValue({
      kind: "url",
      socket: "01",
      reserved: "00",
      path: "02",
      fragment: "03",
    }),
    "url(01:00:02:03)",
  );
  assert.equal(formatSnapshotValue({ kind: "unavailable", reason: "accessor-property" }), "‹accessor-property›");
  assert.equal(formatSnapshotValue({ kind: "string", value: `${"x".repeat(60)}\nsecret` }), `"${"x".repeat(47)}…"`);
});

test("inline property presentation uses one live instance and restores defaults on disconnect", () => {
  const source = [
    "class Player extends ScriptComponent {",
    "  static readonly properties = {",
    "    health: property.number(8),",
    "    dynamic: property.number(getDefault()),",
    "  };",
    "  declare health: number;",
    "}",
  ].join("\n");
  const live = [
    { propertyName: "health", label: "= 100", instanceCount: 1, tooltip: "engine · player · health=100" },
    { propertyName: "dynamic", label: "= 42", instanceCount: 1, tooltip: "engine · player · dynamic=42" },
  ];
  assert.deepEqual(
    propertyValueHints(source, live).map(({ line, label }) => ({ line, label })),
    [
      { line: 2, label: "= 100" },
      { line: 3, label: "= 42" },
    ],
  );
  assert.match(propertyValueHints(source, live)[0].tooltip, /Default: 8[\s\S]*Live instance:/u);
  assert.deepEqual(
    propertyValueHints(source, []).map(({ line, label }) => ({ line, label })),
    [{ line: 2, label: "= 8" }],
  );
  const ambiguous = propertyValueHints(source, [{ ...live[0], instanceCount: 2, label: "= 100 · 50" }]);
  assert.equal(ambiguous[0].label, "= 8");
  assert.match(ambiguous[0].tooltip, /choose an instance/u);
  assert.deepEqual(
    propertyValueHints("// health: property.number(8)\nconst s = 'health: property.number(8)';", live),
    [],
  );
});

test("all component suffixes share live-source ownership across class and object authoring", () => {
  for (const { suffix, kind } of componentDocumentKinds)
    for (const style of ["class", "object"]) {
      const documentPath = path.join(projectRoot, "main", `demo${suffix}`);
      assert.equal(componentDocumentKind(documentPath), kind);
      const state = fixtureState();
      const current = state.targets[0].instances![0] as { source?: string };
      current.source = `main/demo${suffix}`;
      const hints = liveValueHints({ state, projectRoot, documentPath, now: 10_500 });
      assert.equal(hints.find(({ propertyName }) => propertyName === "health")?.label, "= 100", `${suffix} ${style}`);
      const properties = kind === "script" ? "health: property.number(8)," : "";
      const source =
        style === "class"
          ? `class Demo {\nstatic readonly properties = {\n${properties}\n};\n}`
          : `export default defineComponent({\nproperties: {\n${properties}\n},\n});`;
      const inlays = propertyValueHints(source, hints);
      assert.deepEqual(
        inlays.map(({ line, label }) => ({ line, label })),
        kind === "script" ? [{ line: 2, label: "= 100" }] : [],
      );
    }
  for (const suffix of [".editor_script", ".editor.ts", ".ts", ".lua", ".gui_script", ".render_script"]) {
    const documentPath = path.join(projectRoot, "main", `demo${suffix}`);
    assert.equal(componentDocumentKind(documentPath), undefined);
    assert.deepEqual(liveValueHints({ state: fixtureState(), projectRoot, documentPath, now: 10_500 }), []);
  }
});

test("editor property support follows the selected policy rather than fixed GUI/render assumptions", () => {
  const contract = {
    contexts: [
      { contextKind: "game-object", supportsProperties: true },
      { contextKind: "gui-scene", supportsProperties: false },
      { contextKind: "render-instance+graphics", supportsProperties: false },
    ],
  };
  for (const { suffix, kind } of componentDocumentKinds)
    assert.equal(componentPropertySupport(contract, `demo${suffix}`), kind === "script");
  contract.contexts[1].supportsProperties = true;
  assert.equal(componentPropertySupport(contract, "demo.gui.ts"), true);
  assert.equal(componentPropertySupport(contract, "demo.gui_script.ts"), true);
  assert.equal(componentPropertySupport(contract, "demo.editor_script"), undefined);
  assert.equal(componentPropertySupport({}, "demo.script.ts"), undefined);
});
