import { Router } from "express";
import {
  createTicketController,
  deleteTicketController,
  getAllTicketsController,
  getTicketByIdController,
  getTicketUrgencyController,
  updateTicketController
} from "../controllers/ticketController";

export const ticketRoutes = Router();

ticketRoutes.get("/tickets", getAllTicketsController);
ticketRoutes.get("/tickets/:id", getTicketByIdController);
ticketRoutes.get("/tickets/:id/urgency", getTicketUrgencyController);

ticketRoutes.post("/tickets", createTicketController);
ticketRoutes.put("/tickets/:id", updateTicketController);
ticketRoutes.delete("/tickets/:id", deleteTicketController);
