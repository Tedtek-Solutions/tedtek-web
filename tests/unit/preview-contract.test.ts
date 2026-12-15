import { describe, expect, it } from "vitest";

import {
  previewRequestSchema,
  previewResponseSchema,
} from "@/api/website-factory/preview.contract";

import {
  validPreviewRequest,
  validPreviewResponse,
} from "../fixtures/website-preview.fixture";

describe("Website preview contract", () => {
  it("accepts a valid preview request", () => {
    expect(
      previewRequestSchema.safeParse(
        validPreviewRequest,
      ).success,
    ).toBe(true);
  });

  it("rejects unsupported packages", () => {
    expect(
      previewRequestSchema.safeParse({
        ...validPreviewRequest,
        offerSlug: "business-pro",
      }).success,
    ).toBe(false);
  });

  it("rejects unsupported templates", () => {
    expect(
      previewRequestSchema.safeParse({
        ...validPreviewRequest,
        template: {
          id: "unknown-template",
          version: "1.0.0",
        },
      }).success,
    ).toBe(false);
  });

  it("rejects unsupported template versions", () => {
    expect(
      previewRequestSchema.safeParse({
        ...validPreviewRequest,
        template: {
          id: "business-modern",
          version: "2.0.0",
        },
      }).success,
    ).toBe(false);
  });

  it("accepts WhatsApp-only contact information", () => {
    expect(
      previewRequestSchema.safeParse({
        ...validPreviewRequest,
        contact: {
          whatsapp: "+2348012345678",
        },
      }).success,
    ).toBe(true);
  });

  it("rejects missing contact information", () => {
    expect(
      previewRequestSchema.safeParse({
        ...validPreviewRequest,
        contact: {},
      }).success,
    ).toBe(false);
  });

  it("rejects invalid brand colours", () => {
    expect(
      previewRequestSchema.safeParse({
        ...validPreviewRequest,
        branding: {
          primaryColor: "invalid",
          secondaryColor: "#0b1120",
        },
      }).success,
    ).toBe(false);
  });

  it("rejects an empty services array", () => {
    expect(
      previewRequestSchema.safeParse({
        ...validPreviewRequest,
        services: [],
      }).success,
    ).toBe(false);
  });

  it("rejects more than six services", () => {
    expect(
      previewRequestSchema.safeParse({
        ...validPreviewRequest,
        services: Array.from(
          { length: 7 },
          () => validPreviewRequest.services[0],
        ),
      }).success,
    ).toBe(false);
  });

  it("rejects unexpected request properties", () => {
    expect(
      previewRequestSchema.safeParse({
        ...validPreviewRequest,
        price: 0,
      }).success,
    ).toBe(false);
  });

  it("accepts a valid preview response", () => {
    expect(
      previewResponseSchema.safeParse(
        validPreviewResponse,
      ).success,
    ).toBe(true);
  });

  it("rejects empty generated HTML", () => {
    expect(
      previewResponseSchema.safeParse({
        ...validPreviewResponse,
        data: {
          ...validPreviewResponse.data,
          html: "",
        },
      }).success,
    ).toBe(false);
  });
});