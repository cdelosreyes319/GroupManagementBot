import { describe, test, expect } from "vitest";
import { canBotAssign, canOfficerAssign } from "./groupAccess";

describe("canBotAssign", () => {
  test("allows a valid change below the bot's rank", () => {
    expect(canBotAssign(100, 40, 50)).toEqual({ ok: true });
  });

  test("refuses the guest rank (0)", () => {
    const result = canBotAssign(100, 40, 0);
    expect(result.ok).toBe(false);
  });

  test("refuses the owner rank (255)", () => {
    const result = canBotAssign(100, 40, 255);
    expect(result.ok).toBe(false);
  });

  test("refuses a new rank at or above the bot", () => {
    expect(canBotAssign(100, 40, 100).ok).toBe(false);
    expect(canBotAssign(100, 40, 120).ok).toBe(false);
  });

  test("refuses when the target is not a member", () => {
    const result = canBotAssign(100, 0, 50);
    expect(result.ok).toBe(false);
  });

  test("refuses when the target is at or above the bot", () => {
    expect(canBotAssign(100, 100, 50).ok).toBe(false);
    expect(canBotAssign(100, 120, 50).ok).toBe(false);
  });
});

describe("canOfficerAssign", () => {
  // Officer is an Adjudant (8) in Empire Français.
  test("allows a promotion below the officer for a target below the officer", () => {
    expect(canOfficerAssign(8, 3, 6, "Adjudant")).toEqual({ ok: true });
  });

  test("refuses when the officer is not a member of the group", () => {
    const result = canOfficerAssign(0, 3, 6, "Guest");
    expect(result.ok).toBe(false);
  });

  test("refuses a new rank equal to the officer's own rank", () => {
    expect(canOfficerAssign(8, 3, 8, "Adjudant").ok).toBe(false);
  });

  test("refuses a new rank above the officer's own rank (Adjudant cannot make a Maréchal)", () => {
    expect(canOfficerAssign(8, 3, 19, "Adjudant").ok).toBe(false);
  });

  test("refuses a target at the officer's own rank", () => {
    expect(canOfficerAssign(8, 8, 3, "Adjudant").ok).toBe(false);
  });

  test("refuses a target above the officer's own rank", () => {
    expect(canOfficerAssign(8, 13, 3, "Adjudant").ok).toBe(false);
  });

  test("the group owner (255) may give 254", () => {
    expect(canOfficerAssign(255, 3, 254, "Owner")).toEqual({ ok: true });
  });

  test("names the officer's rank when the new rank is too high", () => {
    const result = canOfficerAssign(8, 3, 19, "Adjudant");
    expect(result).toEqual({ ok: false, why: expect.stringContaining("Adjudant") });
  });

  test("names the officer's rank when the target is too high", () => {
    const result = canOfficerAssign(8, 13, 3, "Adjudant");
    expect(result).toEqual({ ok: false, why: expect.stringContaining("Adjudant") });
  });
});
