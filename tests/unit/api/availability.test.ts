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
  availability: {},
  validateBootEnv: vi.fn(),
}));

const mockVerifyToken = vi.hoisted(() => vi.fn());
const mockValidateBootEnv = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/token", () => ({
  verifyToken: mockVerifyToken,
  validateBootEnv: mockValidateBootEnv,
}));

import { GET, POST } from "@/app/api/availability/route";

beforeEach(() => {
  mockQueryBuilder.from.mockReset();
  mockQueryBuilder.where.mockReset();
  mockQueryBuilder.orderBy.mockReset();
  mockQueryBuilder.limit.mockReset();
  mockQueryBuilder.returning.mockReset();
  mockQueryBuilder.values.mockReset();
  mockDb.select.mockReset();
  mockDb.insert.mockReset();
  mockDb.select.mockReturnValue(mockQueryBuilder);
  mockDb.insert.mockReturnValue(mockQueryBuilder);
  mockVerifyToken.mockReset();
  mockValidateBootEnv.mockReset();
});

const mockJson = vi.fn();
const mockRequest = vi.fn(() => ({
  json: mockJson,
  headers: new Headers({ authorization: "Bearer test-token" }),
}));

describe("GET /api/availability", () => {
  it("returns 401 when no token", async () => {
    const req = mockRequest() as any;
    req.headers = new Headers({});
    const res = await GET(req);
    expect(res.status).toBe(401);
  });

  it("returns availability list", async () => {
    (mockVerifyToken as any).mockResolvedValue({ userId: "u_1", workspaceId: "w_1" });
    (mockQueryBuilder.orderBy as any).mockImplementationOnce(() => Promise.resolve([
      { id: "a_1", workspaceId: "w_1", dayOfWeek: 1, startTime: "09:00", endTime: "17:00", isActive: true },
    ]));
    const req = mockRequest() as any;
    const res = await GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.availabilities).toHaveLength(1);
  });
});

describe("POST /api/availability", () => {
  it("returns 401 when no token", async () => {
    const req = mockRequest() as any;
    req.headers = new Headers({});
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 400 when validation fails", async () => {
    (mockVerifyToken as any).mockResolvedValue({ userId: "u_1", workspaceId: "w_1" });
    mockJson.mockResolvedValue({ dayOfWeek: 1, startTime: "invalid", endTime: "17:00" });
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("creates availability", async () => {
    (mockVerifyToken as any).mockResolvedValue({ userId: "u_1", workspaceId: "w_1" });
    mockJson.mockResolvedValue({ dayOfWeek: 1, startTime: "09:00", endTime: "17:00" });
    (mockQueryBuilder.returning as any).mockImplementationOnce(() => Promise.resolve([{ id: "a_1", workspaceId: "w_1", dayOfWeek: 1, startTime: "09:00", endTime: "17:00", isActive: true }]));
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.availability.id).toBe("a_1");
  });
});
