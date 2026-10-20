import { describe, expect, it } from "bun:test";
import { isAdminAccessGranted } from "./adminAccess";

describe("administrative access", () => {
  it("denies a visitor even if a role result is true", () => {
    expect(isAdminAccessGranted(undefined, true, null)).toBe(false);
  });
  it("denies an authenticated non-administrator", () => {
    expect(isAdminAccessGranted("ordinary-user", false, null)).toBe(false);
  });
  it("denies failed or non-boolean role verification", () => {
    expect(isAdminAccessGranted("admin-user", true, new Error("unavailable"))).toBe(false);
    expect(isAdminAccessGranted("admin-user", "true", null)).toBe(false);
  });
  it("allows only an authenticated administrator with successful verification", () => {
    expect(isAdminAccessGranted("admin-user", true, null)).toBe(true);
  });
});