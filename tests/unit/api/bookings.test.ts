import { describe, it, expect, beforeEach, vi } from "vitest";

const mockDb = vi.hoisted(() => ({
  select: vi.fn(),
  insert: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(() => mockDb),
  appointment: {},
}));

const mockVerifyToken = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/token", () => ({
  verifyToken: mockVerifyToken,
}));

import { GET } from "@/app/api/bookings/route";

beforeEach(() => {
  mockDb.select.mockReset();
  mockVerifyToken.mockReset();
});

const mockRequest = vi.fn(() => ({
  headers: new Headers({ authorization: "Bearer test-token" }),
}));

describe("GET /api/bookings", () => {
  it("returns 401 when no token", async () => {
    const req = mockRequest() as any;
    req.headers = new Headers({});
    const res = await GET(req);
    expect(res.status).toBe(401);
  });

  it("returns bookings list", async () => {
    mockVerifyToken.mockResolvedValue({ userId: "u_1", workspaceId: "w_1" });
    mockDb.select.mockResolvedValue([
      { id: "b_1", workspaceId: "w_1", clientName: "John Doe", clientEmail: "john@example.com", startsAt: new Date(), endsAt: new Date(), status: "confirmed" },
    ]);
    const req = mockRequest() as any;
    const res = await GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.bookings).toHaveLength(1);
  });
});
