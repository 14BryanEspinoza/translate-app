import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../../", import.meta.url));
const html = readFileSync(`${root}index.html`, "utf8");
const siteUrl = "https://translate-app-two-ochre.vercel.app/";

function metaContent(attribute: "name" | "property", key: string) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = html.match(
    new RegExp(`<meta[^>]*${attribute}="${escapedKey}"[^>]*content="([^"]*)"`),
  );

  return match?.[1] ?? null;
}

function pngDimensions(path: string) {
  const buffer = readFileSync(path);

  // PNG signature (8 bytes) + IHDR length/type (8 bytes): width and height are
  // big-endian uint32 values at offsets 16 and 20.
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

describe("document metadata", () => {
  it("declares the Spanish language, title and description", () => {
    expect(html).toContain('<html lang="es">');
    expect(html).toMatch(/<title>[^<]+<\/title>/);
    expect(metaContent("name", "description")).toBeTruthy();
    expect(metaContent("name", "author")).toBe("Bryan Espinoza");
  });

  it("declares the deployed URL as canonical and Open Graph URL", () => {
    expect(html).toContain(`<link rel="canonical" href="${siteUrl}" />`);
    expect(metaContent("property", "og:url")).toBe(siteUrl);
  });

  it("points Open Graph and Twitter Card at the existing social image", () => {
    const image = new URL("/og-image.png", siteUrl).href;
    expect(metaContent("property", "og:image")).toBe(image);
    expect(metaContent("name", "twitter:image")).toBe(image);
    expect(metaContent("name", "twitter:card")).toBe("summary_large_image");

    const dimensions = pngDimensions(`${root}public/og-image.png`);
    expect(metaContent("property", "og:image:width")).toBe(
      String(dimensions.width),
    );
    expect(metaContent("property", "og:image:height")).toBe(
      String(dimensions.height),
    );
  });

  it("serves the favicon and robots policy from the public directory", () => {
    expect(html).toContain('rel="icon"');
    expect(html).toContain('href="/favicon.ico"');
    expect(readFileSync(`${root}public/robots.txt`, "utf8")).toContain(
      "Allow: /",
    );
  });
});
