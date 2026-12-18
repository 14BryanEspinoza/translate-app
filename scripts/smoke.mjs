/**
 * Browser smoke test against the production build.
 *
 * Boots `vite preview`, drives a headless Chrome over the DevTools protocol and
 * checks the whole translator flow: initial auto-translation, translating new
 * input with the Traducir button, swapping languages, responsive overflow and a
 * clean console. It also audits WCAG 2.2 A/AA rules with axe-core and reads the
 * browser accessibility tree over CDP. MyMemory is fulfilled by the test so the
 * run needs no network and never depends on the live quota.
 *
 * Chrome is found by `chrome-launcher` (CHROME_PATH overrides it, which is how
 * a local Chromium outside PATH is used).
 */
import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";

import { launch } from "chrome-launcher";
import { preview } from "vite";

const PREVIEW_PORT = 4174;
const VIEWPORTS = [320, 375, 768, 1440];
const INITIAL_TEXT = "Hello, how are you?";
const TYPED_TEXT = "Buenos días";
const AXE_SOURCE = readFileSync(
  new URL("../node_modules/axe-core/axe.min.js", import.meta.url),
  "utf8",
);
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function createCdpClient(ws) {
  let nextId = 0;
  const pending = new Map();
  const listeners = new Map();

  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);

    if (message.id !== undefined) {
      const entry = pending.get(message.id);
      if (!entry) {
        return;
      }
      pending.delete(message.id);
      if (message.error) {
        entry.reject(new Error(`CDP ${message.error.message}`));
      } else {
        entry.resolve(message.result);
      }
      return;
    }

    for (const listener of listeners.get(message.method) ?? []) {
      void listener(message.params, message.sessionId);
    }
  });

  return {
    send(method, params = {}, sessionId) {
      return new Promise((resolve, reject) => {
        const id = ++nextId;
        pending.set(id, { resolve, reject });
        ws.send(
          JSON.stringify({
            id,
            method,
            params,
            ...(sessionId ? { sessionId } : {}),
          }),
        );
      });
    },
    on(method, listener) {
      const list = listeners.get(method) ?? [];
      list.push(listener);
      listeners.set(method, list);
    },
  };
}

async function waitForChrome(port) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) {
        return await response.json();
      }
    } catch {
      // Chrome is still starting.
    }
    await sleep(100);
  }

  throw new Error("Chrome DevTools endpoint did not start.");
}

async function openWebSocket(url) {
  const ws = new WebSocket(url);

  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });

  return ws;
}

async function main() {
  const previewServer = await preview({
    logLevel: "silent",
    preview: { port: PREVIEW_PORT, strictPort: true },
  });
  const baseUrl =
    previewServer.resolvedUrls?.local?.[0] ??
    `http://127.0.0.1:${PREVIEW_PORT}/`;

  let chrome;
  let ws;

  try {
    chrome = await launch({
      chromeFlags: [
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        "--disable-dev-shm-usage",
      ],
      chromePath: process.env.CHROME_PATH || undefined,
      logLevel: "silent",
    });

    const version = await waitForChrome(chrome.port);
    ws = await openWebSocket(version.webSocketDebuggerUrl);
    const client = createCdpClient(ws);

    const consoleErrors = [];
    const pageErrors = [];
    const failedRequests = [];

    client.on("Runtime.consoleAPICalled", (params) => {
      if (params.type === "error") {
        consoleErrors.push(
          params.args.map((arg) => arg.value ?? arg.description).join(" "),
        );
      }
    });
    client.on("Runtime.exceptionThrown", (params) => {
      pageErrors.push(
        params.exceptionDetails.exception?.description ??
          params.exceptionDetails.text,
      );
    });
    client.on("Log.entryAdded", (params) => {
      if (params.entry.level === "error") {
        consoleErrors.push(params.entry.text);
      }
    });
    client.on("Network.responseReceived", (params) => {
      if (params.response.status >= 400) {
        failedRequests.push(`${params.response.status} ${params.response.url}`);
      }
    });
    client.on("Network.loadingFailed", (params) => {
      if (!params.canceled) {
        failedRequests.push(
          `${params.errorText || "network error"} ${params.requestId}`,
        );
      }
    });
    client.on("Fetch.requestPaused", async (params, sessionId) => {
      try {
        const url = new URL(params.request.url);
        const text = url.searchParams.get("q") ?? "";
        const payload = JSON.stringify({
          responseStatus: 200,
          responseData: { translatedText: `ES ${text}` },
        });

        await client.send(
          "Fetch.fulfillRequest",
          {
            requestId: params.requestId,
            responseCode: 200,
            responseHeaders: [
              { name: "Content-Type", value: "application/json" },
              {
                name: "Access-Control-Allow-Origin",
                value: "*",
              },
            ],
            body: Buffer.from(payload).toString("base64"),
          },
          sessionId,
        );
      } catch (error) {
        consoleErrors.push(`translation mock failed: ${error.message}`);
      }
    });

    const { targetId } = await client.send("Target.createTarget", {
      url: "about:blank",
    });
    const { sessionId } = await client.send("Target.attachToTarget", {
      targetId,
      flatten: true,
    });

    await client.send("Page.enable", {}, sessionId);
    await client.send("Runtime.enable", {}, sessionId);
    await client.send("Network.enable", {}, sessionId);
    await client.send("Log.enable", {}, sessionId);
    await client.send(
      "Fetch.enable",
      {
        patterns: [
          {
            urlPattern: "*api.mymemory.translated.net*",
            requestStage: "Request",
          },
        ],
      },
      sessionId,
    );
    await client.send(
      "Emulation.setDeviceMetricsOverride",
      { width: 375, height: 812, deviceScaleFactor: 1, mobile: true },
      sessionId,
    );

    const evaluate = async (expression) => {
      const result = await client.send(
        "Runtime.evaluate",
        { expression, returnByValue: true, awaitPromise: true },
        sessionId,
      );

      if (result.exceptionDetails) {
        throw new Error(
          result.exceptionDetails.exception?.description ??
            result.exceptionDetails.text,
        );
      }

      return result.result.value;
    };

    const waitFor = async (expression, description, timeoutMs = 6000) => {
      const deadline = Date.now() + timeoutMs;

      while (Date.now() < deadline) {
        if (await evaluate(expression)) {
          return;
        }
        await sleep(100);
      }

      throw new Error(`Timed out waiting for ${description}.`);
    };

    await client.send("Page.navigate", { url: baseUrl }, sessionId);
    await waitFor(
      `document.readyState === "complete" && document.querySelector("h1") !== null`,
      "the app to render",
    );

    const heading = await evaluate(
      `document.querySelector("h1")?.textContent ?? ""`,
    );
    if (heading !== "Traductor de idiomas") {
      throw new Error(`Unexpected heading: ${JSON.stringify(heading)}`);
    }

    const title = await evaluate("document.title");
    if (!title.trim()) {
      throw new Error("The document has no title.");
    }

    await waitFor(
      `document.getElementById("response-text")?.value === "ES ${INITIAL_TEXT}"`,
      "the initial auto-translation",
    );

    const languages = await evaluate(`JSON.stringify({
      source: document.getElementById("request-language")?.value,
      target: document.getElementById("response-language")?.value,
    })`);
    if (languages !== JSON.stringify({ source: "en", target: "es" })) {
      throw new Error(`Unexpected default languages: ${languages}`);
    }

    await evaluate(`(() => {
      const textarea = document.getElementById("request-text");
      const setter = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      ).set;
      setter.call(textarea, ${JSON.stringify(TYPED_TEXT)});
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    })()`);

    await evaluate(`(() => {
      const button = [...document.querySelectorAll("button")].find(
        (candidate) => candidate.textContent.trim() === "Traducir",
      );
      button.click();
      return true;
    })()`);

    await waitFor(
      `document.getElementById("response-text")?.value === "ES ${TYPED_TEXT}"`,
      "Traducir to flush the debounced request",
    );

    await evaluate(`(() => {
      document
        .querySelector('button[aria-label="Intercambiar idiomas"]')
        .click();
      return true;
    })()`);

    const swapped = await evaluate(`JSON.stringify({
      source: document.getElementById("request-language")?.value,
      target: document.getElementById("response-language")?.value,
      input: document.getElementById("request-text")?.value,
    })`);
    if (
      swapped !==
      JSON.stringify({
        source: "es",
        target: "en",
        input: `ES ${TYPED_TEXT}`,
      })
    ) {
      throw new Error(`Swap did not update the form: ${swapped}`);
    }

    await waitFor(
      `document.getElementById("response-text")?.value === "ES ES ${TYPED_TEXT}"`,
      "the translation after swapping",
    );

    for (const width of VIEWPORTS) {
      await client.send(
        "Emulation.setDeviceMetricsOverride",
        {
          width,
          height: 900,
          deviceScaleFactor: 1,
          mobile: width < 768,
        },
        sessionId,
      );
      await sleep(150);

      const overflow = await evaluate(`(() => {
        const root = document.documentElement;
        return JSON.stringify({
          scrollWidth: root.scrollWidth,
          clientWidth: root.clientWidth,
        });
      })()`);

      const { scrollWidth, clientWidth } = JSON.parse(overflow);
      if (scrollWidth > clientWidth) {
        throw new Error(
          `Horizontal overflow at ${width}px: ${scrollWidth} > ${clientWidth}`,
        );
      }
    }

    const auditAccessibility = async (label) => {
      await evaluate(AXE_SOURCE);
      const report = JSON.parse(
        await evaluate(`(async () => {
          const results = await window.axe.run(document, {
            runOnly: { type: "tag", values: ${JSON.stringify(AXE_TAGS)} },
          });
          return JSON.stringify({
            violations: results.violations.map((violation) => ({
              id: violation.id,
              impact: violation.impact,
              nodes: violation.nodes.map((node) => node.target.join(" ")),
            })),
            passes: results.passes.length,
          });
        })()`),
      );

      if (report.violations.length > 0) {
        const details = report.violations
          .map(
            (violation) =>
              `${violation.id} (${violation.impact}): ${violation.nodes.join(", ")}`,
          )
          .join("\n");
        throw new Error(`Accessibility violations (${label}):\n${details}`);
      }

      return report.passes;
    };

    const darkAxePasses = await auditAccessibility("dark theme");

    const { nodes: axNodes } = await client.send(
      "Accessibility.getFullAXTree",
      {},
      sessionId,
    );
    const axRoles = new Set(
      axNodes.map((node) => node.role?.value).filter(Boolean),
    );
    for (const role of [
      "heading",
      "textbox",
      "combobox",
      "button",
      "main",
      "contentinfo",
    ]) {
      if (!axRoles.has(role)) {
        throw new Error(`Accessibility tree is missing the "${role}" role.`);
      }
    }
    const liveRegions = axNodes.filter((node) =>
      (node.properties ?? []).some((property) => property.name === "live"),
    );
    const announcer = axNodes.find(
      (node) =>
        node.name?.value === "Traducción lista." &&
        liveRegions.some((region) => region.nodeId === node.parentId),
    );
    if (!announcer) {
      throw new Error(
        "The accessibility tree has no polite announcement for the finished translation.",
      );
    }
    const livePoliteness = liveRegions.find(
      (region) => region.nodeId === announcer.parentId,
    );
    if (
      livePoliteness?.properties?.find((property) => property.name === "live")
        ?.value?.value !== "polite"
    ) {
      throw new Error(
        "The translation announcer must be a polite live region.",
      );
    }
    const textboxesNamed = axNodes.filter(
      (node) =>
        node.role?.value === "textbox" &&
        typeof node.name?.value === "string" &&
        node.name.value.trim().length > 0,
    );
    if (textboxesNamed.length < 2) {
      throw new Error("Expected both textareas to expose an accessible name.");
    }

    await evaluate(`document.getElementById("theme-toggle")?.click()`);
    await waitFor(
      `document.documentElement.dataset.theme === "light" &&
        document.getElementById("theme-toggle")?.getAttribute("aria-pressed") === "true"`,
      "the light theme toggle",
    );
    const storedTheme = await evaluate(
      `window.localStorage.getItem("translate-app:theme")`,
    );
    if (storedTheme !== "light") {
      throw new Error("The light theme was not persisted in localStorage.");
    }
    // Let the theme color transitions settle before auditing contrast.
    await sleep(600);
    const lightAxePasses = await auditAccessibility("light theme");

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `Browser errors:\n${[...consoleErrors, ...pageErrors].join("\n")}`,
      );
    }

    if (failedRequests.length > 0) {
      throw new Error(`Failed requests:\n${failedRequests.join("\n")}`);
    }

    console.log("Smoke passed:");
    console.log("  ✓ rendered heading and title");
    console.log("  ✓ initial auto-translation");
    console.log("  ✓ Traducir flushes the debounce");
    console.log("  ✓ swap updates languages, input and output");
    console.log(`  ✓ no horizontal overflow at ${VIEWPORTS.join("/")}px`);
    console.log(
      `  ✓ axe-core WCAG 2.2 A/AA clean in dark (${darkAxePasses} rules passed) and light (${lightAxePasses} rules passed)`,
    );
    console.log("  ✓ accessibility tree exposes named controls");
    console.log("  ✓ theme toggle persists the light theme");
    console.log("  ✓ no console errors or failed requests");
  } finally {
    ws?.close();
    chrome?.kill();
    await previewServer.close();
  }
}

try {
  await main();
  process.exit(0);
} catch (error) {
  console.error(`Smoke failed: ${error.message}`);
  process.exit(1);
}
