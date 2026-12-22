import { describe, it, expect, beforeEach, vi } from "vitest";

let mockSelectResult: any[] = [];
let mockInsertResult: any[] = [];

const mockSelectBuilder = {
  from: () => mockSelectBuilder,
  where: () => mockSelectBuilder,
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
  appointment: {},
  workspace: {},
  validateBootEnv: vi.fn(),
}));

const mockValidateBootEnv = vi.hoisted(() => vi.fn());

import { POST } from "@/app/api/book/route";

beforeEach(() => {
  mockSelectResult = [];
  mockInsertResult = [];
  mockDb.select.mockClear();
  mockDb.insert.mockClear();
  mockValidateBootEnv.mockClear();
});

const mockJson = vi.fn();
const mockRequest = vi.fn(() => ({
  json: mockJson,
}));

const validBooking = {
  workspaceId: "550e8400-e29b-41d4-a716-446655440000",
  clientName: "John Doe",
  clientEmail: "john@example.com",
  startsAt: "2026-12-25T10:00:00Z",
  endsAt: "2026-12-25T10:30:00Z",
};

describe("POST /api/book", () => {
  it("returns 400 when missing fields", async () => {
    mockJson.mockResolvedValue({});
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 409 when time slot conflict", async () => {
    mockJson.mockResolvedValue(validBooking);
    mockSelectResult = [{ id: "b_1" }];
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(409);
  });

  it("creates booking successfully", async () => {
    mockJson.mockResolvedValue(validBooking);
    mockSelectResult = [];
    mockInsertResult = [{ id: "b_1", workspaceId: validBooking.workspaceId, clientName: "John Doe", clientEmail: "john@example.com" }];
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.booking.id).toBe("b_1");
  });
});
