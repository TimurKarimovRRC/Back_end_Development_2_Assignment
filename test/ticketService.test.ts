import {
  ageMulti,
  Ticket,
  calculateTicketAgeDays,
  calculateUrgencyScore,
  getUrgencyMessage,
  resetTicketStoreForTesting,
  getTicketById
} from "../src/api/v1/services/ticketService";

describe("Ticket Urgency (Service)", () => {
  beforeEach(() => {
    resetTicketStoreForTesting();
  });

  it("should calculate ageDays correctly (floor days)", () => {
    const now: Date = new Date("2025-01-15T10:00:00.000Z");
    const createdAt: string = "2025-01-13T10:00:00.000Z";

    const ageDays: number = calculateTicketAgeDays(createdAt, now);

    expect(ageDays).toBe(2);
  });

  it("should return urgencyScore 0 for resolved tickets", () => {
    const now: Date = new Date("2025-01-15T10:00:00.000Z");
    const resolvedTicket: Ticket = {
      id: 99,
      title: "Resolved",
      description: "Done",
      priority: "critical",
      status: "resolved",
      createdAt: "2025-01-10T10:00:00.000Z"
    };

    const score: number = calculateUrgencyScore(resolvedTicket, now);

    expect(score).toBe(0);
  });

  it("should calculate urgencyScore using base + ageDays * multiplier", () => {
    const now: Date = new Date("2025-01-15T10:00:00.000Z");

    const ticket: Ticket = {
      id: 100,
      title: "Test",
      description: "Test",
      priority: "high",
      status: "open",
      createdAt: "2025-01-13T10:00:00.000Z"
    };

    const ageDays: number = calculateTicketAgeDays(ticket.createdAt, now);
    const score: number = calculateUrgencyScore(ticket, now);

    expect(ageDays).toBe(2);
    expect(score).toBe(30 + ageDays * ageMulti);
  });

  it("should return a resolved message for resolved tickets", () => {
    const resolved: Ticket | undefined = getTicketById(7);

    expect(resolved).toBeDefined();

    const score: number = calculateUrgencyScore(resolved as Ticket);
    const message: string = getUrgencyMessage(resolved as Ticket, score);

    expect(message).toBe("Resolved ticket");
  });
});
