import assert from "node:assert/strict";
import test from "node:test";

// Renders the built worker (dist/server/index.js) the same way Render does,
// so `npm test` catches a page that fails to server-render before it ships.
async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the namecard maker page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>명함 제작소/);
  assert.match(html, /<canvas width="1600" height="900"/);
  // All eleven designs must be offered; spot-check the two base ones and the last one.
  assert.match(html, /카빌리지 오렌지/);
  assert.match(html, /카빌리지 블루/);
  assert.match(html, /메리츠캐피탈/);
  assert.match(html, /PNG 이미지 저장/);
});
