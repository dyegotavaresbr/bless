import { describe, expect, it } from "vitest";
import { avatarDataUri, avatarSvg, avatarVariants, defaultAvatarIndex } from "./avatars";

describe("avatares", () => {
  it("gera um SVG para cada personagem", () => {
    avatarVariants.forEach((_, index) => {
      expect(avatarSvg(index)).toMatch(/^<svg[\s\S]*<\/svg>$/);
      expect(avatarDataUri(index)).toMatch(/^data:image\/svg\+xml/);
    });
  });

  it("escolhe sempre o mesmo personagem para a mesma conta", () => {
    const index = defaultAvatarIndex("0f8e2c1a-1234");
    expect(defaultAvatarIndex("0f8e2c1a-1234")).toBe(index);
    expect(index).toBeGreaterThanOrEqual(0);
    expect(index).toBeLessThan(avatarVariants.length);
  });
});
