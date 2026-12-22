import { describe, it, expect, beforeEach, vi } from "vitest";

const mockDb = vi.hoisted(() => ({
  select: vi.fn(),
  insert: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(() => mockDb),
  appointment: {},
}));

import { POST } from "@/app/api/book/route";

beforeEach(() => {
  mockDb.select.mockReset();
  mockDb.insert.mockReset();
});

const mockJson = vi.fn();
const mockRequest = vi.fn(() => ({
  json: mockJson,
}));

describe("POST /api/book", () => {
  it("returns 400 when missing fields", async () => {
    mockJson.mockResolvedValue({});
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 409 when time slot conflict", async () => {
    mockJson.mockResolvedValue({
      workspaceId: "w_1",
      clientName: "John Doe",
      clientEmail: "john@example.com",
      startsAt: "2026-12-25T10:00:00Z",
      endsAt: "2026-12-25T10:30:00Z",
    });
    mockDb.select.mockResolvedValue([{ id: "b_1" }]);
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(409);
  });

  it("creates booking successfully", async () => {
    mockJson.mockResolvedValue({
      workspaceId: "w_1",
      clientName: "John Doe",
      clientEmail: "john@example.com",
      startsAt: "2026-12-25T10:00:00Z",
      endsAt: "2026-12-25T10:30:00Z",
    });
    mockDb.select.mockResolvedValue([]);
    mockDb.insert.mockResolvedValue([{ id: "b_1", workspaceId: "w_1", clientName: "John Doe", clientEmail: "john@example.com" }]);
    const req = mockRequest() as any;
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.booking.id).toBe("b_1");
  });
});
