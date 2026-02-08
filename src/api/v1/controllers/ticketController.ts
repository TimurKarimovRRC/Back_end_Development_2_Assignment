import { Request, Response } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import {
  TicketPriority,
  TicketStatus,
  createTicket,
  deleteTicketById,
  getAllTickets,
  getTicketById,
  getTicketUrgencyById,
  updateTicketById
} from "../services/ticketService";

const allowedPriorities: TicketPriority[] = ["critical", "high", "medium", "low"];
const allowedStatuses: TicketStatus[] = ["open", "in-progress", "resolved"];

function isValidPriority(value: unknown): value is TicketPriority {
  return typeof value === "string" && allowedPriorities.includes(value as TicketPriority);
}

function isValidStatus(value: unknown): value is TicketStatus {
  return typeof value === "string" && allowedStatuses.includes(value as TicketStatus);
}
