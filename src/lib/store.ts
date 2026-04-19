import { useEffect, useState, useSyncExternalStore } from 'react';
import type { StaffSession, Ticket, TicketStatus } from './types';
import { SITES, STAFF } from './seed';

const TICKETS_KEY = 'll_qq_tickets_v1';
const STAFF_SESSION_KEY = 'll_qq_staff_session_v1';
const CUSTOMER_TICKET_KEY = 'll_qq_customer_ticket_v1';
const CHANNEL_NAME = 'll_qq_channel_v1';

/* ---------------- broadcast & subscription ---------------- */

let channel: BroadcastChannel | null = null;
function getChannel() {
  if (typeof window === 'undefined') return null;
  if (channel) return channel;
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
  } catch {
    channel = null;
  }
  return channel;
}

const subscribers = new Set<() => void>();

function notify() {
  subscribers.forEach((fn) => {
    try {
      fn();
    } catch {
      /* noop */
    }
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === TICKETS_KEY || e.key === STAFF_SESSION_KEY || e.key === CUSTOMER_TICKET_KEY) {
      notify();
    }
  });
  const c = getChannel();
  if (c) {
    c.addEventListener('message', () => notify());
  }
}

function broadcast() {
  const c = getChannel();
  c?.postMessage({ t: Date.now() });
  notify();
}

/* ---------------- tickets crud ---------------- */

function readTickets(): Ticket[] {
  try {
    const raw = localStorage.getItem(TICKETS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Ticket[];
  } catch {
    return [];
  }
}

function writeTickets(tickets: Ticket[]) {
  localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  broadcast();
}

export function getAllTickets(): Ticket[] {
  return readTickets();
}

export function getTicket(id: string): Ticket | undefined {
  return readTickets().find((t) => t.id === id);
}

export function getTicketsBySite(siteId: string) {
  return readTickets().filter((t) => t.siteId === siteId);
}

export function getTicketsByRoom(siteId: string, roomId: string) {
  return readTickets().filter((t) => t.siteId === siteId && t.roomId === roomId);
}

export function nextQueueNumber(siteId: string, roomId: string) {
  const tickets = getTicketsByRoom(siteId, roomId);
  const max = tickets.reduce((m, t) => Math.max(m, t.number), 0);
  return max + 1;
}

export function createTicket(params: { siteId: string; roomId: string; name?: string; phone?: string }): Ticket {
  const ticket: Ticket = {
    id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    siteId: params.siteId,
    roomId: params.roomId,
    number: nextQueueNumber(params.siteId, params.roomId),
    name: params.name?.trim() || undefined,
    phone: params.phone?.trim() || undefined,
    status: 'waiting',
    createdAt: Date.now(),
  };
  const tickets = readTickets();
  tickets.push(ticket);
  writeTickets(tickets);
  saveCustomerTicketId(ticket.id);
  return ticket;
}

export function updateTicket(id: string, patch: Partial<Ticket>) {
  const tickets = readTickets();
  const idx = tickets.findIndex((t) => t.id === id);
  if (idx < 0) return;
  tickets[idx] = { ...tickets[idx], ...patch };
  writeTickets(tickets);
}

export function setStatus(id: string, status: TicketStatus) {
  const now = Date.now();
  const patch: Partial<Ticket> = { status };
  if (status === 'called') patch.calledAt = now;
  if (status === 'shooting') patch.startedAt = now;
  if (status === 'done') patch.completedAt = now;
  if (status === 'cancelled') patch.cancelledAt = now;
  updateTicket(id, patch);
}

export function registerLoyalty(id: string, name: string, phone: string) {
  updateTicket(id, { name: name.trim(), phone: phone.trim() });
}

export function submitFeedback(id: string, rating: number, feedback?: string) {
  updateTicket(id, { rating, feedback, status: 'done' });
}

/** Call the first waiting ticket in room; returns it or null. */
export function callNext(siteId: string, roomId: string): Ticket | null {
  const tickets = readTickets()
    .filter((t) => t.siteId === siteId && t.roomId === roomId && t.status === 'waiting')
    .sort((a, b) => a.number - b.number);
  const next = tickets[0];
  if (!next) return null;
  setStatus(next.id, 'called');
  return next;
}

export function getCurrentShootingOrCalled(siteId: string, roomId: string): Ticket | undefined {
  return readTickets()
    .filter((t) => t.siteId === siteId && t.roomId === roomId && (t.status === 'called' || t.status === 'shooting'))
    .sort((a, b) => a.number - b.number)[0];
}

/* ---------------- customer session (this device's ticket) ---------------- */

function saveCustomerTicketId(id: string) {
  try {
    localStorage.setItem(CUSTOMER_TICKET_KEY, id);
  } catch {
    /* noop */
  }
}

export function getCustomerTicketId(): string | null {
  try {
    return localStorage.getItem(CUSTOMER_TICKET_KEY);
  } catch {
    return null;
  }
}

export function clearCustomerTicket() {
  try {
    localStorage.removeItem(CUSTOMER_TICKET_KEY);
  } catch {
    /* noop */
  }
}

/* ---------------- staff session ---------------- */

export function loginStaff(phone: string, password: string): StaffSession | null {
  const s = STAFF.find((st) => st.phone === phone.trim() && st.password === password);
  if (!s) return null;
  const session: StaffSession = { staffId: s.id, siteId: s.siteId, loggedInAt: Date.now() };
  localStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(session));
  broadcast();
  return session;
}

export function getStaffSession(): StaffSession | null {
  try {
    const raw = localStorage.getItem(STAFF_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StaffSession;
  } catch {
    return null;
  }
}

export function logoutStaff() {
  localStorage.removeItem(STAFF_SESSION_KEY);
  broadcast();
}

/* ---------------- hooks ---------------- */

function subscribe(cb: () => void) {
  subscribers.add(cb);
  return () => {
    subscribers.delete(cb);
  };
}

const EMPTY_TICKETS: Ticket[] = [];
function readTicketsSnapshot(): Ticket[] {
  return readTickets();
}

export function useTickets(): Ticket[] {
  return useSyncExternalStore(subscribe, readTicketsSnapshot, () => EMPTY_TICKETS);
}

export function useTicket(id: string | null | undefined): Ticket | undefined {
  const tickets = useTickets();
  if (!id) return undefined;
  return tickets.find((t) => t.id === id);
}

export function useStaffSession(): StaffSession | null {
  const [session, setSession] = useState<StaffSession | null>(() => getStaffSession());
  useEffect(() => {
    const unsub = subscribe(() => setSession(getStaffSession()));
    return unsub;
  }, []);
  return session;
}

/* ---------------- stats helpers ---------------- */

export function roomWaitingCount(siteId: string, roomId: string) {
  return readTickets().filter(
    (t) => t.siteId === siteId && t.roomId === roomId && (t.status === 'waiting' || t.status === 'called' || t.status === 'shooting')
  ).length;
}

export function estimatedReadyAt(siteId: string, roomId: string, avgMinutes: number) {
  const count = roomWaitingCount(siteId, roomId);
  const extra = Math.max(0, count) * avgMinutes;
  return Date.now() + extra * 60_000;
}

/* ---------------- seed demo data (first run) ---------------- */

export function seedIfEmpty() {
  if (readTickets().length > 0) return;
  const now = Date.now();
  const site = SITES[0];
  const demo: Ticket[] = [
    {
      id: `t_seed_1`,
      siteId: site.id,
      roomId: site.rooms[0].id,
      number: 1,
      name: 'Khách hàng A',
      phone: '0912345678',
      status: 'shooting',
      createdAt: now - 12 * 60_000,
      calledAt: now - 5 * 60_000,
      startedAt: now - 2 * 60_000,
    },
    {
      id: `t_seed_2`,
      siteId: site.id,
      roomId: site.rooms[0].id,
      number: 2,
      name: 'Mai Chi',
      phone: '0988111222',
      status: 'waiting',
      createdAt: now - 9 * 60_000,
    },
    {
      id: `t_seed_3`,
      siteId: site.id,
      roomId: site.rooms[1].id,
      number: 1,
      status: 'waiting',
      createdAt: now - 6 * 60_000,
    },
    {
      id: `t_seed_4`,
      siteId: site.id,
      roomId: site.rooms[2].id,
      number: 1,
      name: 'Hải Đăng',
      phone: '0977888999',
      status: 'done',
      createdAt: now - 40 * 60_000,
      calledAt: now - 35 * 60_000,
      startedAt: now - 30 * 60_000,
      completedAt: now - 25 * 60_000,
      rating: 5,
      feedback: 'Phòng đẹp, nhân viên nhiệt tình!',
    },
    {
      id: `t_seed_5`,
      siteId: site.id,
      roomId: site.rooms[3].id,
      number: 1,
      name: 'Phương Linh',
      phone: '0933444555',
      status: 'cancelled',
      createdAt: now - 50 * 60_000,
      cancelledAt: now - 45 * 60_000,
    },
  ];
  writeTickets(demo);
}
