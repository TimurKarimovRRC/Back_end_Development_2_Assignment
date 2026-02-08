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


export function getAllTicketsController(request: Request, response: Response): void {
  const ticketList = getAllTickets();

  response.status(HTTP_STATUS.OK).json({
    count: ticketList.length,
    tickets: ticketList
  });
  
}

export function getTicketByIdController(request: Request, response: Response): void {
  const ticketId = Number(request.params.id);

  if (Number.isNaN(ticketId)) {
    response.status(HTTP_STATUS.BAD_REQUEST).json({ error: "Ticket id must be a number." });
    return;
  }

  const ticket = getTicketById(ticketId);

  if (!ticket) {
    response.status(HTTP_STATUS.NOT_FOUND).json({ error: "Ticket not found" });
    return;
  }

  response.status(HTTP_STATUS.OK).json(ticket);
}

export function getTicketUrgencyController(request: Request, response: Response): void {
  const ticketId = Number(request.params.id);

  if (Number.isNaN(ticketId)) {
    response.status(HTTP_STATUS.BAD_REQUEST).json({ error: "Ticket id must be a number." });
    return;
  }

  const urgencyResult = getTicketUrgencyById(ticketId);

  if (!urgencyResult) {
    response.status(HTTP_STATUS.NOT_FOUND).json({ error: "Ticket not found" });
    return;
  }

  response.status(HTTP_STATUS.OK).json(urgencyResult);
}

export function createTicketController(request: Request, response: Response): void {
  const title: unknown = request.body?.title;
  const description: unknown = request.body?.description;
  const priority: unknown = request.body?.priority;

  if (!title) {
    response.status(HTTP_STATUS.BAD_REQUEST).json({ error: "Missing required field: title" });
    return;
  }

  if (!description) {
    response.status(HTTP_STATUS.BAD_REQUEST).json({ error: "Missing required field: description" });
    return;
  }

  if (!priority || !isValidPriority(priority)) {
    response.status(HTTP_STATUS.BAD_REQUEST).json({
      error: "Invalid priority. Must be one of: critical, high, medium, low"
    });
    return;
  }

  const createdTicket = createTicket(String(title), String(description), priority);
  response.status(HTTP_STATUS.CREATED).json(createdTicket);
}

export function updateTicketController(request: Request, response: Response): void {
  const ticketId = Number(request.params.id);

  if (Number.isNaN(ticketId)) {
    response.status(HTTP_STATUS.BAD_REQUEST).json({ error: "Ticket id must be a number." });
    return;
  }

  const priority: unknown = request.body?.priority;
  const status: unknown = request.body?.status;

  if (priority !== undefined && !isValidPriority(priority)) {
    response.status(HTTP_STATUS.BAD_REQUEST).json({
      error: "Invalid priority. Must be one of: critical, high, medium, low"
    });
    return;
  }

  if (status !== undefined && !isValidStatus(status)) {
    response.status(HTTP_STATUS.BAD_REQUEST).json({
      error: "Invalid status. Must be one of: open, in-progress, resolved"
    });
    return;
  }

  const updatedTicket = updateTicketById(ticketId, request.body);

  if (!updatedTicket) {
    response.status(HTTP_STATUS.NOT_FOUND).json({ error: "Ticket not found" });
    return;
  }

  response.status(HTTP_STATUS.OK).json(updatedTicket);
}

export function deleteTicketController(request: Request, response: Response): void {
  const ticketId = Number(request.params.id);

  if (Number.isNaN(ticketId)) {
    response.status(HTTP_STATUS.BAD_REQUEST).json({ error: "Ticket id must be a number." });
    return;
  }

  const isDeleted = deleteTicketById(ticketId);

  if (!isDeleted) {
    response.status(HTTP_STATUS.NOT_FOUND).json({ error: "Ticket not found" });
    return;
  }

  response.status(HTTP_STATUS.OK).json({ message: "Ticket deleted." });
}
