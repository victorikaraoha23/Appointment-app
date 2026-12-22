import { describe, it, expect, beforeEach, vi } from "vitest";

const mockQueryBuilder = {
  from: vi.fn(() => mockQueryBuilder),
  where: vi.fn(() => mockQueryBuilder),
  limit: vi.fn(() => mockQueryBuilder),
  values: vi.fn(() => mockQueryBuilder),
};

const mockDb = vi.hoisted(() => ({
  select: vi.fn(() => mockQueryBuilder),
}));

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(() => mockDb),
  user: {},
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

import { POST } from "@/app/api/auth/login/route";

beforeEach(() => {
  mockQueryBuilder.from.mockReset();
  mockQueryBuilder.where.mockReset();
  mockQueryBuilder.limit.mockReset();
  mockQueryBuilder.values.mockReset();
  mockDb.select.mockReset();
  mockDb.select.mockReturnValue(mockQueryBuilder);
  mockVerifyToken.mockReset();
  mockValidateBootEnv.mockReset();
  mockSignToken.mockReset();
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
    (mockQueryBuilder.where as any).mockImplementationOnce(() => Promise.resolve([]));
    const req = mockRequest() as any;
    req.headers = new Headers({ authorization: "Bearer test-token" });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns user token when credentials valid", async () => {
    mockJson.mockResolvedValue({ email: "test@test.com", password: "password123" });
    (mockQueryBuilder.where as any).mockImplementationOnce(() => Promise.resolve([{ id: "u_1", email: "test@test.com", passwordHash: "hash", workspaceId: "w_1" }]));
    const req = mockRequest() as any;
    req.headers = new Headers({ authorization: "Bearer test-token" });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.user).toBeDefined();
    expect(body.token).toBeDefined();
  });
});
