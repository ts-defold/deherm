import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import * as fc from "fast-check";
import { deriveCppJsonSourceFacts } from "../packages/cli/src/cpp-json-source.mjs";
import { extractJsonSerializerShapes } from "../packages/compiler/src/json-serializer-effects.mjs";
import { assertJsonPayload } from "../packages/compiler/src/json-shape-ir.mjs";
import { crossCheckHttpDocumentation } from "../packages/compiler/src/http-documentation-report.mjs";
import { renderHttpProtocol } from "../packages/compiler/src/http-protocol-generator.mjs";

const config = {
  namespaces: ["Library"],
  builder: {
    init: "Init",
    append: "Write",
    appendChar: "Character",
    free: "Free",
    detach: "Detach",
    dataMember: "data",
    sizeMember: "size",
  },
  format: { function: "Format", output: 0, format: 2 },
  send: { function: "Send", buffer: 2, status: 1 },
};
const preamble = `namespace Library {
struct Buffer { char* data; unsigned size; };
void Init(Buffer*); void Write(Buffer*,const char*); void Character(Buffer*,char); void Free(Buffer*); char* Detach(Buffer*);
int Format(char*,unsigned,const char*,...); void Send(void*,int,Buffer*);
void Numeric(Buffer* output,double value){char buffer[64];Format(buffer,sizeof(buffer),"%g",value);Write(output,buffer);}
void Quoted(Buffer* output,const char* value){Character(output,'"');Write(output,value);Character(output,'"');}
void Nested(Buffer* output){Write(output,"{\\"value\\":");Numeric(output,4);Write(output,"}");}
`;
let hasClang = true;
try {
  execFileSync("clang++", ["--version"], { stdio: "ignore" });
} catch {
  hasClang = false;
}
async function derive(source) {
  const root = await mkdtemp(path.join(tmpdir(), "deherm-json-facts-"));
  try {
    await writeFile(path.join(root, "library.cpp"), preamble + source + "\n}");
    const facts = await deriveCppJsonSourceFacts({ root, sourceFiles: ["library.cpp"], recipe: { payload: config } });
    assert.deepEqual(facts.diagnostics, []);
    const projection = extractJsonSerializerShapes(
      facts.definitions,
      [{ key: "GET /sample", method: "GET", path: "/sample", handler: "Handler" }],
      config,
    );
    return { facts, projection, shape: projection.routes[0].response };
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test(
  "Clang serializer effects preserve nullable/optional fields, arrays, aliases and source buffer edits",
  { skip: !hasClang },
  async () => {
    const result = await derive(`void Handler(void* context){
  Buffer response;Init(&response);Write(&response,"{\\"ok\\":true,\\"data\\":{");
  Write(&response,"\\"count\\":");Numeric(&response,2);
  Write(&response,",\\"title\\":");Quoted(&response,"hello");
  if(context){Write(&response,",\\"optional\\":true");}
  Write(&response,",\\"maybe\\":");if(context)Numeric(&response,3);else Write(&response,"null");
  Write(&response,",\\"items\\":[");for(unsigned i=0;i<3;i++){if(i)Write(&response,",");Nested(&response);}Write(&response,"]}");
  response.size--;response.data[response.size]=0;
  Write(&response,",\\"tail\\":");Numeric(&response,5);Write(&response,"}}");Send(context,200,&response);
 }`);
    assert.equal(result.shape.type, "object");
    assert.equal(result.shape.properties.count.type, "number");
    assert.equal(result.shape.properties.title.type, "string");
    assert.equal(result.shape.required.includes("optional"), false);
    assert.deepEqual(
      result.shape.properties.maybe.anyOf.map((shape) => shape.type),
      ["null", "number"],
    );
    assert.equal(result.shape.properties.items.items.properties.value.type, "number");
    assert.equal(result.shape.properties.tail.type, "number");
    assert.deepEqual(result.projection.diagnostics, []);
    assertJsonPayload(result.shape, { count: 2, title: "hello", maybe: null, items: [{ value: 4 }], tail: 5 });
    assert.throws(
      () => assertJsonPayload(result.shape, { count: "wrong", title: "hello", maybe: 3, items: [], tail: 5 }),
      /count/u,
    );
    const protocol = { schemaVersion: 1, basePath: "/v1", routes: result.projection.routes };
    const before = renderHttpProtocol(protocol);
    const report = crossCheckHttpDocumentation(
      protocol,
      '### `GET /v1/sample`\nResponse data:\n```json\n{"count":"a documentation mistake"}\n```',
    );
    assert.equal(report.findings[0].code, "documentation-type-disagreement");
    assert.deepEqual(renderHttpProtocol(protocol), before, "documentation must never influence generated payloads");
    assert.match(before.declarations, /"count": number/u);
  },
);

test(
  "new source fields and primitive writer renames project mechanically without per-API recipes",
  { skip: !hasClang },
  async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uniqueArray(fc.integer({ min: 1, max: 9999 }), { minLength: 1, maxLength: 8 }),
        async (ids) => {
          const names = ["constructor", "__proto__", ...ids.map((id) => `field_${id}`)];
          const fields = names
            .map(
              (name, index) =>
                `Write(&response,${JSON.stringify(`${index ? "," : ""}"${name}":`)});Numeric(&response,${index});`,
            )
            .join("\n");
          const result = await derive(
            `void Handler(void* context){Buffer response;Init(&response);Write(&response,"{\\"ok\\":true,\\"data\\":{");${fields}Write(&response,"}}");Send(context,200,&response);}`,
          );
          assert.deepEqual(Object.keys(result.shape.properties).sort(), names.sort());
          assert.ok(Object.values(result.shape.properties).every((shape) => shape.type === "number"));
          const protocol = {
            schemaVersion: 1,
            basePath: "/v1",
            routes: result.projection.routes,
            jsonDefinitions: result.projection.jsonDefinitions,
          };
          const emitted = renderHttpProtocol(protocol);
          const loaded = await import(
            `data:text/javascript;base64,${Buffer.from(emitted.javascript).toString("base64")}`
          );
          assert.deepEqual(
            loaded.protocol,
            JSON.parse(JSON.stringify(protocol)),
            "schema keys must remain data when emitted as JavaScript",
          );
          const payload = Object.fromEntries(names.map((name) => [name, 1]));
          const bound = loaded.bind({ request: async () => payload });
          await bound["GET /sample"]();
          payload.__proto__ = "wrong";
          await assert.rejects(bound["GET /sample"](), /source type number/u);
        },
      ),
      { numRuns: 12 },
    );
  },
);

test("recovery ASTs cannot supply positive payload facts and retain the raw route", { skip: !hasClang }, async () => {
  const root = await mkdtemp(path.join(tmpdir(), "deherm-json-recovery-"));
  try {
    await writeFile(path.join(root, "library.cpp"), preamble + "void Handler(void*){ MISSING_TYPE corrupt; } }");
    const facts = await deriveCppJsonSourceFacts({ root, sourceFiles: ["library.cpp"], recipe: { payload: config } });
    assert.equal(facts.definitions.length, 0);
    assert.equal(facts.diagnostics[0].code, "incomplete-json-source-ast");
    const projected = extractJsonSerializerShapes(
      facts.definitions,
      [{ key: "GET /sample", handler: "Handler" }],
      config,
    );
    assert.equal(projected.routes[0].response.type, "unknown");
    assert.equal(projected.routes[0].key, "GET /sample");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("boolean output guards and reset loops preserve one successful JSON snapshot", { skip: !hasClang }, async () => {
  const result = await derive(`
 bool Build(Buffer* page,bool available){if(!available)return false;Write(page,"{\\"value\\":");Numeric(page,8);Write(page,"}");return true;}
 void Handler(void* context){Buffer page;do{Init(&page);if(!Build(&page,context!=0))return;break;}while(true);
 Buffer response;Init(&response);Write(&response,"{\\"ok\\":true,\\"data\\":");Write(&response,page.data);Write(&response,"}");Send(context,200,&response);}
 `);
  assert.deepEqual(result.projection.diagnostics, []);
  assert.equal(result.shape.properties.value.type, "number");
  assert.ok(result.shape.required.includes("value"));
});

test(
  "recursive values, lexical shadowing and request reader ABI types share source identities",
  { skip: !hasClang },
  async () => {
    const root = await mkdtemp(path.join(tmpdir(), "deherm-json-identity-"));
    try {
      const source =
        preamble +
        `
  bool ReadUnsigned(void*,const char*,unsigned* value){*value=1;return true;}
  void Tree(Buffer* output,unsigned depth){Write(output,"{\\"count\\":");Numeric(output,depth);if(depth){Write(output,",\\"child\\":");Tree(output,depth-1);}Write(output,"}");}
  void Tree(Buffer* output,const char* other){Write(output,"{\\"text\\":");Quoted(output,other);Write(output,"}");}
  void Handler(void* context){unsigned count=0;ReadUnsigned(context,"limit",&count);Buffer response;Init(&response);Write(&response,"{\\"ok\\":true,\\"data\\":");
    {Buffer response;Init(&response);Write(&response,"ignored");}
    Tree(&response,count);Write(&response,"}");Send(context,200,&response);}
  }`;
      await writeFile(path.join(root, "library.cpp"), source);
      const facts = await deriveCppJsonSourceFacts({ root, sourceFiles: ["library.cpp"], recipe: { payload: config } });
      const configured = { ...config, readers: [{ function: "ReadUnsigned", key: 1, value: 2 }] };
      const result = extractJsonSerializerShapes(
        facts.definitions,
        [{ key: "GET /sample", handler: "Handler" }],
        configured,
      );
      assert.deepEqual(result.diagnostics, []);
      const shape = result.routes[0].response;
      assert.equal(shape.properties.count.type, "number");
      assert.equal(shape.properties.child.type, "reference");
      assertJsonPayload(
        shape,
        { count: 2, child: { count: 1, child: { count: 0 } } },
        "payload",
        result.jsonDefinitions,
      );
      assert.throws(
        () => assertJsonPayload(shape, { count: 2, child: { count: "wrong" } }, "payload", result.jsonDefinitions),
        /count/u,
      );
      assert.ok(result.routes[0].request.properties.limit.anyOf.some((value) => value.type === "number"));
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
);

test(
  "an unseen serializer keeps a callable JSON fallback and audits the missing rule",
  { skip: !hasClang },
  async () => {
    const result = await derive(`void ExternalWriter(Buffer*);
 void Handler(void* context){Buffer response;Init(&response);Write(&response,"{\\"ok\\":true,\\"data\\":{");ExternalWriter(&response);Write(&response,"}}");Send(context,200,&response);}`);
    const route = result.projection.routes[0];
    assert.equal(route.key, "GET /sample");
    assert.equal(route.response.type, "unknown");
    assert.equal(route.payloadSelection.pattern, "generic-json");
    assert.ok(route.payloadSelection.reasons.includes("unresolved-json-helper"));
    assertJsonPayload(route.response, { whatever: "the upstream serializer returns" });
    const docs = crossCheckHttpDocumentation(
      { basePath: "/v1", routes: [route] },
      "### `GET /v1/sample`\nResponse data includes:\n- `new_field`: string.",
    );
    assert.equal(docs.findings.length, 0, "absence of extraction evidence is not proof of documentation error");
    assert.equal(docs.unresolved, 1);
  },
);
