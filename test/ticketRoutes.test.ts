import request from "supertest";
import { app } from "../src/app";
import { resetTicketStoreForTesting } from "../src/api/v1/services/ticketService";


describe("Ticket Routes", () => {
  beforeEach(() => {
    resetTicketStoreForTesting();
  });

  it("should return all tickets with count (GET /api/v1/tickets)", async () => {
    const response = await request(app).get("/api/v1/tickets");

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(7);
    expect(Array.isArray(response.body.tickets)).toBe(true);
  });

  it("should return one ticket by id (GET /api/v1/tickets/:id)", async () => {
    const response = await request(app).get("/api/v1/tickets/1");

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(1);
    expect(response.body.title).toBeDefined();
  });

  it("should return 404 when ticket not found (GET /api/v1/tickets/:id)", async () => {
    const response = await request(app).get("/api/v1/tickets/9999");

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Ticket not found");
  });

  it("should create a ticket and return 201 (POST /api/v1/tickets)", async () => {
    const response = await request(app).post("/api/v1/tickets").send({
      title: "New issue",
      description: "Something is broken",
      priority: "high"
    });

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();
    expect(response.body.status).toBe("open");
    expect(response.body.createdAt).toBeDefined();
  });

  it("should return 400 for invalid priority (POST /api/v1/tickets)", async () => {
    const response = await request(app).post("/api/v1/tickets").send({
      title: "Bad priority",
      description: "Testing validation",
      priority: "urgent"
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe(
      "Invalid priority. Must be one of: critical, high, medium, low"
    );
  });

  it("should delete a ticket and return 200 (DELETE /api/v1/tickets/:id)", async () => {
    const response = await request(app).delete("/api/v1/tickets/1");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Ticket deleted.");
  });
});
