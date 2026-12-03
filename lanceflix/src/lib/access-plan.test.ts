import { describe, expect, it } from "vitest";
import { episodes } from "./catalog";
import { accessPlan, environmentFromToken, isFreeEpisode, mayAcquireDevice, purchaseGrantsAccess, settledPurchaseStatus } from "./access-plan";

describe("Permanent episode access", () => {
  it("offers a single R$ 47 payment with permanent access", () => {
    expect(accessPlan.amount).toBe(4700);
    expect(accessPlan.currency).toBe("brl");
    expect(accessPlan.recurring).toBe(false);
    expect(accessPlan.expiresAt).toBeNull();
  });
  it("only makes the first episode free", () => {
    expect(episodes.filter((episode) => isFreeEpisode(episode.id)).map((episode) => episode.id)).toEqual(["caminho"]);
    expect(episodes.filter((episode) => !isFreeEpisode(episode.id))).toHaveLength(37);
  });
  it("requires a confirmed purchase of the correct plan", () => {
    expect(purchaseGrantsAccess({ status: "paid", price_id: "bastidores_permanente", environment: "live" }, "live")).toBe(true);
    for (const status of ["pending", "failed", "expired", "refunded", "disputed"]) {
      expect(purchaseGrantsAccess({ status, price_id: "bastidores_permanente", environment: "live" }, "live")).toBe(false);
    }
    expect(purchaseGrantsAccess({ status: "paid", price_id: "another_plan", environment: "live" }, "live")).toBe(false);
  });
  it("never unlocks live videos with a test payment", () => {
    expect(purchaseGrantsAccess({ status: "paid", price_id: "bastidores_permanente", environment: "sandbox" }, "live")).toBe(false);
    expect(environmentFromToken(undefined)).toBeNull();
    expect(environmentFromToken("unknown")).toBeNull();
    expect(environmentFromToken("pk_test_example")).toBe("sandbox");
    expect(environmentFromToken("pk_live_example")).toBe("live");
  });
  it("blocks a second device while the first device is active", () => {
    expect(accessPlan.simultaneousDevices).toBe(1);
    expect(mayAcquireDevice({ deviceHash: "first", expiresAt: 2000 }, "second", 1000)).toBe(false);
    expect(mayAcquireDevice({ deviceHash: "first", expiresAt: 2000 }, "first", 1000)).toBe(true);
    expect(mayAcquireDevice({ deviceHash: "first", expiresAt: 2000 }, "second", 2000)).toBe(true);
  });
  it("revokes access after a full refund or chargeback even when the original payment succeeded", () => {
    expect(settledPurchaseStatus({ paid: true, refunded: true, disputed: false })).toBe("refunded");
    expect(settledPurchaseStatus({ paid: true, refunded: false, disputed: true })).toBe("disputed");
    expect(settledPurchaseStatus({ paid: true, refunded: false, disputed: false })).toBe("paid");
  });
});