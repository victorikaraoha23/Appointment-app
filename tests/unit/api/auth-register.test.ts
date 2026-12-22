import { describe, it, expect, beforeEach, vi } from "vitest";

const mockQueryBuilder = {
  from: vi.fn(() => mockQueryBuilder),
  where: vi.fn(() => mockQueryBuilder),
  orderBy: vi.fn(() => mockQueryBuilder),
  limit: vi.fn(() => mockQueryBuilder),
  returning: vi.fn(() => mockQueryBuilder),
  values: vi.fn(() => mockQueryBuilder),
};

const mockDb = vi.hoisted(() => ({
  select: vi.fn(() => mockQueryBuilder),
  insert: vi.fn(() => mockQueryBuilder),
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
  mockQueryBuilder.from.mockReset();
  mockQueryBuilder.where.mockReset();
  mockQueryBuilder.returning.mockReset();
  mockQueryBuilder.values.mockReset();
  mockDb.select.mockReset();
  mockDb.insert.mockReset();
  mockDb.select.mockReturnValue(mockQueryBuilder);
  mockDb.insert.mockReturnValue(mockQueryBuilder);
  mockVerifyToken.mockReset();
  mockValidateBootEnv.mockReset();
  mockSignToken.mockReset();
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
    (mockQueryBuilder.where as any).mockImplementationOnce(() => Promise.resolve([{ email: "test@test.com" }]));
    (mockQueryBuilder.returning as any).mockImplementationOnce(() => Promise.resolve([{ id: "u_1" }]));
    const req = mockRequest() as any;
    req.headers = new Headers({ authorization: "Bearer test-token" });
    const res = await POST(req);
    expect(res.status).toBe(409);
  });

  it("returns user token when registration successful", async () => {
    mockJson.mockResolvedValue({ email: "new@test.com", password: "password123" });
    (mockQueryBuilder.where as any).mockImplementationOnce(() => Promise.resolve([]));
    (mockQueryBuilder.returning as any).mockImplementationOnce(() => Promise.resolve([{ id: "u_1", email: "new@test.com" }]));
    const req = mockRequest() as any;
    req.headers = new Headers({ authorization: "Bearer test-token" });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.user).toBeDefined();
    expect(body.token).toBeDefined();
  });
});
