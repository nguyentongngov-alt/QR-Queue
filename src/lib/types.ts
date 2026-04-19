export type TicketStatus = 'waiting' | 'called' | 'shooting' | 'done' | 'cancelled';

export interface Site {
  id: string;
  name: string;
  rooms: Room[];
}

export interface Room {
  id: string;
  siteId: string;
  name: string;
  avgMinutes: number;
}

export interface Ticket {
  id: string;
  siteId: string;
  roomId: string;
  number: number;
  name?: string;
  phone?: string;
  status: TicketStatus;
  createdAt: number;
  calledAt?: number;
  startedAt?: number;
  completedAt?: number;
  cancelledAt?: number;
  rating?: number;
  feedback?: string;
}

export interface StaffAccount {
  id: string;
  siteId: string;
  phone: string;
  password: string;
  name: string;
}

export interface StaffSession {
  staffId: string;
  siteId: string;
  loggedInAt: number;
}
