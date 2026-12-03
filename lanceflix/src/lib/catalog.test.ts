import { describe, expect, it } from "vitest";
import { catalog, episodes, getEpisode, isVideoReady, journey, mentorship, onAir, parseSeason, properties, searchCatalog } from "./catalog";

describe("Catalog search", () => {
  it("uses the requested Lanceflix Avançado WhatsApp contact", () => {
    expect(new URL(mentorship.href).pathname).toBe("/5511953213950");
  });
  it("finds an episode with case- and accent-insensitive input", () => {
    expect(searchCatalog("  ATE ONDE VAI A SUA ATUACAO  ").map((item) => item.id)).toEqual(["g01c3"]);
  });

  it("returns no items for a query without matches", () => {
    expect(searchCatalog("zzzzzzzzzz")).toEqual([]);
  });
});

describe("Property offers", () => {
  it("sends every offer link to larimobi.com", () => {
    expect(properties.slice(0, 4).map((item) => item.href)).toEqual([
      "https://larimobi.com/",
      "https://larimobi.com/?preco_max=150000",
      "https://larimobi.com/?tipo_venda=direta",
      "https://larimobi.com/?financiamento=1",
    ]);
    expect(catalog.filter((item) => item.href.includes("fex"))).toEqual([]);
    expect(properties.every((item) => new URL(item.href).hostname === "larimobi.com")).toBe(true);
  });
  it("includes no more than ten distinct opportunity selections", () => {
    expect(properties.length).toBeGreaterThan(0);
    expect(properties.length).toBeLessThanOrEqual(10);
    expect(new Set(properties.map((item) => item.id)).size).toBe(properties.length);
  });
  it("replaces all former channel destinations with larimobi.com", () => {
    expect(onAir.map((item) => item.href)).toEqual(Array(4).fill("https://larimobi.com/"));
    expect(catalog.filter((item) => new URL(item.href, "https://lanceflix.larimobi.com.br").hostname === "canaw.app")).toEqual([]);
  });
});

describe("Bastidores do Leilão", () => {
  it("turns each of the six source modules into a season", () => {
    expect(journey.map((item) => [item.seasonNumber, item.category])).toEqual([
      [1, "Temporada"], [2, "Temporada"], [3, "Temporada"],
      [4, "Temporada"], [5, "Temporada"], [6, "Temporada"],
    ]);
  });

  it("creates one episode for each chapter in original season order", () => {
    expect(journey.map((item) => item.episodes.map((episode) => episode.sourceChapterId))).toEqual([
      ["g01c1", "g01c2", "g01c3", "g01c4", "g01c5", "g01c6"],
      ["g02c1", "g02c2", "g02c3", "g02c4", "g02c5", "g02c6"],
      ["g03c1", "g03c2", "g03c3", "g03c4", "g03c5", "g03c6", "g03c7"],
      ["g04c1", "g04c2", "g04c3", "g04c4", "g04c5", "g04c6", "g04c7"],
      ["g05c1", "g05c2", "g05c3", "g05c4", "g05c5", "g05c6"],
      ["g06c1", "g06c2", "g06c3", "g06c4", "g06c5", "g06c6"],
    ]);
    expect(episodes).toHaveLength(38);
    expect(new Set(episodes.map((episode) => episode.id)).size).toBe(38);
  });

  it("directs every chapter to its own internal video page, never the dossier", () => {
    expect(catalog.filter((item) => item.href.includes("dossie-assessor-area"))).toEqual([]);
    expect(episodes.every((episode) => episode.href === `/assistir/${episode.id}`)).toBe(true);
    expect(journey.map((item) => item.href)).toEqual([
      "/serie/bastidores-do-leilao?temporada=1", "/serie/bastidores-do-leilao?temporada=2",
      "/serie/bastidores-do-leilao?temporada=3", "/serie/bastidores-do-leilao?temporada=4",
      "/serie/bastidores-do-leilao?temporada=5", "/serie/bastidores-do-leilao?temporada=6",
    ]);
  });

  it("does not mark an episode available until its video exists", () => {
    const episode = getEpisode("caminho");
    if (!episode) throw new Error("First episode is missing");
    const withoutVideo = { ...episode };
    delete withoutVideo.videoUrl;
    expect(isVideoReady(withoutVideo)).toBe(false);
    expect(isVideoReady({ ...episode, videoUrl: " " })).toBe(false);
    expect(isVideoReady({ ...episode, videoUrl: "/episode.mp4" })).toBe(true);
  });

  it("resolves valid season selections and rejects nonexistent seasons", () => {
    expect(parseSeason("6")).toBe(6);
    expect(parseSeason("4")).toBe(4);
    expect(parseSeason("7")).toBe(1);
    expect(parseSeason("0")).toBe(1);
    expect(parseSeason("unknown")).toBe(1);
  });
});