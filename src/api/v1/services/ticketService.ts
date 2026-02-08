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