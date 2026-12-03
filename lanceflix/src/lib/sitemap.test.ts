import { describe, expect, it } from "vitest";
import { sitemapXML } from "./sitemap";

describe("Public sitemap", () => {
  it("uses the public origin and omits unsupported modification dates", () => {
    expect(sitemapXML("https://lanceflix.larimobi.com.br", [{ path: "/" }, { path: "/assistir/caminho" }])).toBe('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://lanceflix.larimobi.com.br/</loc></url><url><loc>https://lanceflix.larimobi.com.br/assistir/caminho</loc></url></urlset>');
  });
  it("rejects external destinations", () => {
    expect(() => sitemapXML("https://lanceflix.larimobi.com.br", [{ path: "//external.example/" }])).toThrow();
  });
});