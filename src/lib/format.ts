import type { TicketStatus } from './types';

export function fmtTime(ts: number) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function fmtDateTime(ts: number) {
  const d = new Date(ts);
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  return `${fmtTime(ts)} · ${dd}/${mo}`;
}

export function fmtDate(ts: number) {
  const d = new Date(ts);
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const yy = d.getFullYear();
  return `${dd}/${mo}/${yy}`;
}

export const STATUS_LABEL: Record<TicketStatus, string> = {
  waiting: 'Đang chờ',
  called: 'Đã đến lượt',
  shooting: 'Đang chụp',
  done: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export const STATUS_CHIP: Record<TicketStatus, string> = {
  waiting: 'chip chip-waiting',
  called: 'chip chip-called',
  shooting: 'chip chip-shooting',
  done: 'chip chip-done',
  cancelled: 'chip chip-cancelled',
};

export function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export function ticketCode(number: number) {
  return `#${pad2(number)}`;
}
