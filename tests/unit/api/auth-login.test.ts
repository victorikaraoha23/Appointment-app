import { describe, it, expect, beforeEach, vi } from "vitest";

let mockSelectResult: any[] = [];

const mockSelectBuilder = {
  from: () => mockSelectBuilder,
  where: () => mockSelectBuilder,
  limit: () => mockSelectBuilder,
  then: (resolve: (val: any[]) => void) => resolve(mockSelectResult),
};

const mockDb = vi.hoisted(() => ({
  select: vi.fn(() => mockSelectBuilder),
}));

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(() => mockDb),
  user: {},
  workspace: {},
  validateBootEnv: vi.fn(),
}));

const mockVerifyToken = vi.hoisted(() => vi.fn());
const mockValidateBootEnv = vi.hoisted(() => vi.fn());
const mockSignToken = vi.hoisted(() => vi.fn().mockResolvedValue("mock-token"));
const mockVerifyPassword = vi.hoisted(() => vi.fn().mockResolvedValue(true));
vi.mock("@/lib/auth/password", () => ({
  verifyPassword: mockVerifyPassword,
}));
vi.mock("@/lib/auth/token", () => ({
  verifyToken: mockVerifyToken,
  validateBootEnv: mockValidateBootEnv,
  signToken: mockSignToken,
}));

import { POST } from "@/app/api/auth/login/route";

beforeEach(() => {
  mockSelectResult = [];
  mockDb.select.mockClear();
  mockVerifyToken.mockClear();
  mockValidateBootEnv.mockClear();
  mockSignToken.mockClear();
  mockVerifyPassword.mockClear();
});

const mockJson = vi.fn();
const mockRequest = vi.fn(() => ({
  json: mockJson,
  headers: new Headers({ authorization: "Bearer test-token" }),
}));

describe("POST /api/auth/login", () => {
  it("returns 400 when no credentials", async () => {
    const req = mockRequest() as any;
    req.headers = new Headers({});
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 401 when user not found", async () => {
    mockJson.mockResolvedValue({ email: "test@test.com", password: "password123" });
    mockSelectResult = [];
    const req = mockRequest() as any;
    req.headers = new Headers({ authorization: "Bearer test-token" });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns user token when credentials valid", async () => {
    mockJson.mockResolvedValue({ email: "test@test.com", password: "password123" });
    mockSelectResult = [{ id: "u_1", email: "test@test.com", passwordHash: "hash", workspaceId: "w_1" }];
    const req = mockRequest() as any;
    req.headers = new Headers({ authorization: "Bearer test-token" });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.user).toBeDefined();
    expect(body.token).toBeDefined();
  });
});
