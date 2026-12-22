import { describe, it, expect, beforeEach, vi } from "vitest";

const mockDb = vi.hoisted(() => ({
  select: vi.fn(),
  insert: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(() => mockDb),
  availability: {},
}));

const mockVerifyToken = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/token", () => ({
  verifyToken: mockVerifyToken,
}));

import { GET, POST } from "@/app/api/availability/route";

beforeEach(() => {
  mockDb.select.mockReset();
  mockDb.insert.mockReset();
  mockVerifyToken.mockReset();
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
    mockVerifyToken.mockResolvedValue({ userId: "u_1", workspaceId: "w_1" });
    mockDb.select.mockResolvedValue([
      { id: "a_1", workspaceId: "w_1", dayOfWeek: 1, startTime: "09:00", endTime: "17:00", isActive: true },
    ]);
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
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 400 when validation fails", async () => {
    mockVerifyToken.mockResolvedValue({ userId: "u_1", workspaceId: "w_1" });
    mockJson.mockResolvedValue({ dayOfWeek: 1, startTime: "invalid", endTime: "17:00" });
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("creates availability", async () => {
    mockVerifyToken.mockResolvedValue({ userId: "u_1", workspaceId: "w_1" });
    mockJson.mockResolvedValue({ dayOfWeek: 1, startTime: "09:00", endTime: "17:00" });
    mockDb.insert.mockResolvedValue([{ id: "a_1", workspaceId: "w_1", dayOfWeek: 1, startTime: "09:00", endTime: "17:00", isActive: true }]);
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.availability.id).toBe("a_1");
  });
});
