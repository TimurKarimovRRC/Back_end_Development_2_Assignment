export type TicketPriority = "critical" | "high" | "medium" | "low";
export type TicketStatus = "open" | "in-progress" | "resolved";

export interface Ticket {
  id: number;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
}


export interface TicketUrgencyResponse extends Ticket {
  ageDays: number;
  urgencyScore: number;
  urgencyMessage: string;
}

export const ageMulti: number = 2;

const baseUrgencyByPriority: Record<TicketPriority, number> = {
  critical: 50,
  high: 30,
  medium: 20,
  low: 10
};

function isoDaysAgoAtTenUtc(daysAgo: number): string {
  const date: Date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(10, 0, 0, 0);
  return date.toISOString();
}

function buildInitialTickets(): Ticket[] {
  const dayOffsets: number[] = [3, 2, 6, 5, 9, 6, 10];

  const initialTickets: Ticket[] = [
    {
      id: 1,
      title: "Update footer copyright year",
      description: "Footer still shows 2024",
      priority: "low",
      status: "open",
      createdAt: isoDaysAgoAtTenUtc(dayOffsets[0])
    },
    {
      id: 2,
      title: "Profile picture upload slow",
      description: "Upload takes 30+ seconds",
      priority: "medium",
      status: "open",
      createdAt: isoDaysAgoAtTenUtc(dayOffsets[1])
    },
    {
      id: 3,
      title: "Dashboard loading slowly",
      description: "Dashboard takes 10+ seconds to load",
      priority: "medium",
      status: "open",
      createdAt: isoDaysAgoAtTenUtc(dayOffsets[2])
    },
    {
      id: 4,
      title: "Password reset email delayed",
      description: "Reset emails taking over 30 minutes",
      priority: "high",
      status: "open",
      createdAt: isoDaysAgoAtTenUtc(dayOffsets[3])
    },
    {
      id: 5,
      title: "Export to PDF not working",
      description: "PDF export fails silently",
      priority: "high",
      status: "open",
      createdAt: isoDaysAgoAtTenUtc(dayOffsets[4])
    },
    {
      id: 6,
      title: "Login page not loading",
      description: "Users report blank screen on login",
      priority: "critical",
      status: "open",
      createdAt: isoDaysAgoAtTenUtc(dayOffsets[5])
    },
    {
      id: 7,
      title: "Dark mode toggle broken",
      description: "Dark mode doesn't persist after refresh",
      priority: "medium",
      status: "resolved",
      createdAt: isoDaysAgoAtTenUtc(dayOffsets[6])
    }
  ];

  return initialTickets;
}


let ticketStore: Ticket[] = [];
let nextTicketId: number = 1;

function resetTicketStore(): void {
  ticketStore = buildInitialTickets();
``
  nextTicketId =
    ticketStore.reduce((maxId: number, ticket: Ticket) => {
      return Math.max(maxId, ticket.id);
    }, 0) + 1;
}

resetTicketStore();

export function resetTicketStoreForTesting(): void {
  resetTicketStore();
}


export function getAllTickets(): Ticket[] {
  return ticketStore;
}

export function getTicketById(ticketId: number): Ticket | undefined {
  return ticketStore.find((ticket: Ticket) => ticket.id === ticketId);
}

export function createTicket(title: string, description: string, priority: TicketPriority): Ticket {
  const createdTicket: Ticket = {
    id: nextTicketId,
    title,  
    description,
    priority,
    status: "open",
    createdAt: new Date().toISOString()
  };

  nextTicketId += 1;
  ticketStore.push(createdTicket);

  return createdTicket;
}

export function updateTicketById(
  ticketId: number,
  updates: Partial<Omit<Ticket, "id" | "createdAt">>
): Ticket | undefined {
  const existingTicket: Ticket | undefined = getTicketById(ticketId);

  if (!existingTicket) {
    return undefined;
  }

  if (updates.title !== undefined) existingTicket.title = updates.title;
  if (updates.description !== undefined) existingTicket.description = updates.description;
  if (updates.priority !== undefined) existingTicket.priority = updates.priority as TicketPriority;
  if (updates.status !== undefined) existingTicket.status = updates.status as TicketStatus;

  return existingTicket;
}

export function deleteTicketById(ticketId: number): boolean {
  const index: number = ticketStore.findIndex((ticket: Ticket) => ticket.id === ticketId);

  if (index === -1) {
    return false;
  }

  ticketStore.splice(index, 1);
  return true;
}



export function calculateTicketAgeDays(createdAtIso: string, now: Date = new Date()): number {
  const createdAt: Date = new Date(createdAtIso);

  if (Number.isNaN(createdAt.getTime())) {
    return 0;
  }

  const millisecondsPerDay: number = 1000 * 60 * 60 * 24;
  const ageMilliseconds: number = now.getTime() - createdAt.getTime();
  const ageDays: number = Math.floor(ageMilliseconds / millisecondsPerDay);

  return ageDays < 0 ? 0 : ageDays;
}


export function calculateUrgencyScore(ticket: Ticket, now: Date = new Date()): number {
  if (ticket.status === "resolved") {
    return 0;
  }

  const baseScore: number = baseUrgencyByPriority[ticket.priority];
  const ageDays: number = calculateTicketAgeDays(ticket.createdAt, now);
  const urgencyScore: number = baseScore + ageDays * ageMulti;

  return urgencyScore;
}

export function getUrgencyMessage(ticket: Ticket, urgencyScore: number): string {
  if (ticket.status === "resolved") {
    return "Resolved ticket";
  }

  if (urgencyScore >= 100) return "Immediate attention required";
  if (urgencyScore >= 70) return "High urgency";
  if (urgencyScore >= 40) return "Moderate urgency";
  return "Low urgency";
}


export function getTicketUrgencyById(
  ticketId: number,
  now: Date = new Date()
): TicketUrgencyResponse | undefined {
  const ticket: Ticket | undefined = getTicketById(ticketId);

  if (!ticket) {
    return undefined;
  }

  const ageDays: number = calculateTicketAgeDays(ticket.createdAt, now);
  const urgencyScore: number = calculateUrgencyScore(ticket, now);
  const urgencyMessage: string = getUrgencyMessage(ticket, urgencyScore);

  return {
    ...ticket,
    ageDays,
    urgencyScore,
    urgencyMessage
  };
}
