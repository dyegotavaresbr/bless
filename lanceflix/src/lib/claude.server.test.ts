import { describe, expect, it } from "vitest";
import { extractJson } from "./claude.server";

describe("extractJson", () => {
  it("remove cercas de markdown e texto em volta", () => {
    expect(extractJson('```json\n{"a":1}\n```')).toBe('{"a":1}');
    expect(extractJson('Claro! {"a":{"b":2}} Fim.')).toBe('{"a":{"b":2}}');
    expect(extractJson('{"a":1}')).toBe('{"a":1}');
  });
});
