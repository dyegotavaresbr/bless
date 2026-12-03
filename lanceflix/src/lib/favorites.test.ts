import { describe, expect, it } from "vitest";
import { favoriteEpisodes, hasSavedEpisodes } from "./favorites";

describe("episode favorites", () => {
  it("shows the list only after the first saved episode and hides it after the last removal", () => {
    expect(hasSavedEpisodes(favoriteEpisodes([]))).toBe(false);
    expect(hasSavedEpisodes(favoriteEpisodes(["caminho"]))).toBe(true);
    expect(hasSavedEpisodes(favoriteEpisodes([]))).toBe(false);
  });
  it("keeps saved episodes in saved order", () => {
    expect(favoriteEpisodes(["clientes", "caminho"]).map((item) => item.id)).toEqual(["clientes", "caminho"]);
  });
  it("does not include non-episodes or removed catalog items", () => {
    expect(favoriteEpisodes(["pratique", "mentoria", "missing"])).toEqual([]);
  });
  it("keeps existing saved IDs connected to individual chapters after the season change", () => {
    expect(favoriteEpisodes(["caminho", "encontrar", "analisar", "calcular", "arrematar", "clientes", "piloto"]).map((item) => item.href)).toEqual([
      "/assistir/caminho", "/assistir/encontrar", "/assistir/analisar", "/assistir/calcular",
      "/assistir/arrematar", "/assistir/clientes", "/assistir/piloto",
    ]);
    expect(favoriteEpisodes(["temporada-1"])).toEqual([]);
  });
});