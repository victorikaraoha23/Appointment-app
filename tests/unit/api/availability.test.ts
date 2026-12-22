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
  mockSelectResult = [];
  mockInsertResult = [];
  mockDb.select.mockClear();
  mockDb.insert.mockClear();
  mockVerifyToken.mockClear();
  mockValidateBootEnv.mockClear();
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
    mockSelectResult = [
      { id: "a_1", workspaceId: "w_1", dayOfWeek: 1, startTime: "09:00", endTime: "17:00", isActive: true },
    ];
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
    mockInsertResult = [{ id: "a_1", workspaceId: "w_1", dayOfWeek: 1, startTime: "09:00", endTime: "17:00", isActive: true }];
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.availability.id).toBe("a_1");
  });
});
