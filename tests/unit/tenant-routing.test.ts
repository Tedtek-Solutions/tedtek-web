import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { NextRequest } from "next/server";

import { proxy } from "@/proxy";

function createRequest(
  host: string,
  pathname = "/",
  method = "GET",
): NextRequest {
  return new NextRequest(
    `http://${host}${pathname}`,
    {
      method,
      headers: {
        host,
      },
    },
  );
}

describe("Tenant website routing", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    "tedtek.com.ng",
    "www.tedtek.com.ng",
    "tedtek-web.vercel.app",
    "localhost:3000",
  ])("preserves main application routing on %s", (host) => {
    const response = proxy(
      createRequest(host, "/dashboard"),
    );

    expect(
      response.headers.get("x-middleware-next"),
    ).toBe("1");
  });

  it("rewrites customer website requests", () => {
    const response = proxy(
      createRequest("acme-solutions.tedtek.com.ng"),
    );

    const rewrite = response.headers.get(
      "x-middleware-rewrite",
    );

    expect(rewrite).not.toBeNull();

    expect(new URL(rewrite!).pathname).toBe(
      "/tenant-sites/acme-solutions",
    );
  });

  it("supports local development subdomains", () => {
    vi.stubEnv("NODE_ENV", "development");

    const response = proxy(
      createRequest("acme-solutions.localhost:3000"),
    );

    const rewrite = response.headers.get(
      "x-middleware-rewrite",
    );

    expect(rewrite).not.toBeNull();

    expect(new URL(rewrite!).pathname).toBe(
      "/tenant-sites/acme-solutions",
    );
  });

  it.each([
    "/dashboard",
    "/login",
    "/register",
    "/api/auth/me",
    "/api/website-drafts",
    "/tenant-sites/other-business",
  ])("blocks tenant access to %s", (path) => {
    const response = proxy(
      createRequest(
        "acme-solutions.tedtek.com.ng",
        path,
      ),
    );

    expect(response.status).toBe(404);
  });

  it("blocks direct access to internal delivery routes", () => {
    const response = proxy(
      createRequest(
        "tedtek.com.ng",
        "/tenant-sites/acme-solutions",
      ),
    );

    expect(response.status).toBe(404);
  });

  it("rejects nested tenant subdomains", () => {
    const response = proxy(
      createRequest(
        "another.acme-solutions.tedtek.com.ng",
      ),
    );

    expect(response.status).toBe(404);
  });

  it("rejects tenant POST requests", () => {
    const response = proxy(
      createRequest(
        "acme-solutions.tedtek.com.ng",
        "/",
        "POST",
      ),
    );

    expect(response.status).toBe(405);
  });

  it("serves tenant robots.txt", async () => {
    const response = proxy(
      createRequest(
        "acme-solutions.tedtek.com.ng",
        "/robots.txt",
      ),
    );

    expect(response.status).toBe(200);

    expect(await response.text()).toContain(
      "User-agent: *",
    );
  });
});