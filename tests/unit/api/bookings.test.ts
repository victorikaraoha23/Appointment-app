import { describe, it, expect, beforeEach, vi } from "vitest";

let mockSelectResult: any[] = [];

const mockSelectBuilder = {
  from: () => mockSelectBuilder,
  where: () => mockSelectBuilder,
  orderBy: () => mockSelectBuilder,
  then: (resolve: (val: any[]) => void) => resolve(mockSelectResult),
};

const mockDb = vi.hoisted(() => ({
  select: vi.fn(() => mockSelectBuilder),
}));

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(() => mockDb),
  appointment: {},
  validateBootEnv: vi.fn(),
}));

const mockVerifyToken = vi.hoisted(() => vi.fn());
const mockValidateBootEnv = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/token", () => ({
  verifyToken: mockVerifyToken,
  validateBootEnv: mockValidateBootEnv,
}));

import { GET } from "@/app/api/bookings/route";

beforeEach(() => {
  mockSelectResult = [];
  mockDb.select.mockClear();
  mockVerifyToken.mockClear();
  mockValidateBootEnv.mockClear();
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
    (mockVerifyToken as any).mockResolvedValue({ userId: "u_1", workspaceId: "w_1" });
    mockSelectResult = [
      { id: "b_1", workspaceId: "w_1", clientName: "John Doe", clientEmail: "john@example.com", startsAt: new Date(), endsAt: new Date(), status: "confirmed" },
    ];
    const req = mockRequest() as any;
    const res = await GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.bookings).toHaveLength(1);
  });
});
