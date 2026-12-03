import { beforeEach, describe, expect, it } from "vitest";
import { getWatchEntry, percentWatched, saveWatchProgress } from "./watch-progress";

describe("watch progress", () => {
  beforeEach(() => { window.localStorage.clear(); saveWatchProgress("reset", 99, 100); });

  it("salva o ponto em que o episódio parou", () => {
    saveWatchProgress("caminho", 30, 60);
    expect(getWatchEntry("caminho")?.time).toBe(30);
    expect(percentWatched(getWatchEntry("caminho"))).toBe(50);
  });

  it("remove o episódio quando ele termina", () => {
    saveWatchProgress("g01c2", 30, 60);
    saveWatchProgress("g01c2", 59, 60);
    expect(getWatchEntry("g01c2")).toBeUndefined();
  });
});
