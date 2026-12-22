import { describe, it, expect, beforeEach, vi } from "vitest";

let mockSelectResult: any[] = [];
let mockInsertResult: any[] = [];

const mockSelectBuilder = {
  from: () => mockSelectBuilder,
  where: () => mockSelectBuilder,
  orderBy: () => mockSelectBuilder,
  limit: () => mockSelectBuilder,
  then: (resolve: (val: any[]) => void) => resolve(mockSelectResult),
};

const mockInsertBuilder = {
  values: () => mockInsertBuilder,
  returning: () => mockInsertBuilder,
  then: (resolve: (val: any[]) => void) => resolve(mockInsertResult),
};

const mockDb = vi.hoisted(() => ({
  select: vi.fn(() => mockSelectBuilder),
  insert: vi.fn(() => mockInsertBuilder),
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
vi.mock("@/lib/auth/token", () => ({
  verifyToken: mockVerifyToken,
  validateBootEnv: mockValidateBootEnv,
  signToken: mockSignToken,
}));

import { POST } from "@/app/api/auth/register/route";

beforeEach(() => {
  mockSelectResult = [];
  mockInsertResult = [];
  mockDb.select.mockClear();
  mockDb.insert.mockClear();
  mockVerifyToken.mockClear();
  mockValidateBootEnv.mockClear();
  mockSignToken.mockClear();
});

const mockJson = vi.fn();
const mockRequest = vi.fn(() => ({
  json: mockJson,
  headers: new Headers({ authorization: "Bearer test-token" }),
}));

describe("POST /api/auth/register", () => {
  it("returns 400 when email or password missing", async () => {
    const req = mockRequest() as any;
    req.headers = new Headers({ authorization: "Bearer test-token" });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 409 when user already exists", async () => {
    mockJson.mockResolvedValue({ email: "test@test.com", password: "password123" });
    mockSelectResult = [{ email: "test@test.com" }];
    mockInsertResult = [{ id: "u_1" }];
    const req = mockRequest() as any;
    req.headers = new Headers({ authorization: "Bearer test-token" });
    const res = await POST(req);
    expect(res.status).toBe(409);
  });

  it("returns user token when registration successful", async () => {
    mockJson.mockResolvedValue({ email: "new@test.com", password: "password123" });
    mockSelectResult = [];
    mockInsertResult = [{ id: "u_1", email: "new@test.com" }];
    const req = mockRequest() as any;
    req.headers = new Headers({ authorization: "Bearer test-token" });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.user).toBeDefined();
    expect(body.token).toBeDefined();
  });
});
