import { describe, expect, it } from "vitest";

import {
  registerSchema,
  loginSchema,
  authResponseSchema,
} from "@/api/auth/auth.contract";

import {
  validRegistration,
  validLogin,
  validAuthResponse,
  createBackendAuthResponse,
} from "../fixtures/auth.fixture";

describe("Authentication contracts", () => {
  it("accepts valid registration information", () => {
    expect(
      registerSchema.safeParse(validRegistration)
        .success,
    ).toBe(true);
  });

  it("normalizes account email addresses", () => {
    const result = registerSchema.parse({
      ...validRegistration,
      email: " CUSTOMER@EXAMPLE.COM ",
    });

    expect(result.email).toBe(
      "customer@example.com",
    );
  });

  it("rejects short registration passwords", () => {
    expect(
      registerSchema.safeParse({
        ...validRegistration,
        password: "short",
      }).success,
    ).toBe(false);
  });

  it("rejects unexpected registration properties", () => {
    expect(
      registerSchema.safeParse({
        ...validRegistration,
        role: "ADMIN",
      }).success,
    ).toBe(false);
  });

  it("preserves password whitespace", () => {
    const password = ` ${validLogin.password} `;

    const result = loginSchema.parse({
      ...validLogin,
      password,
    });

    expect(result.password).toBe(password);
  });

  it("rejects empty login passwords", () => {
    expect(
      loginSchema.safeParse({
        ...validLogin,
        password: "",
      }).success,
    ).toBe(false);
  });

  it("accepts a valid customer response", () => {
    expect(
      authResponseSchema.safeParse(
        validAuthResponse,
      ).success,
    ).toBe(true);
  });

  it("strips session information from browser-facing responses", () => {
    const result = authResponseSchema.parse(
      createBackendAuthResponse(),
    );

    expect(result.data).not.toHaveProperty(
      "session",
    );
  });
});