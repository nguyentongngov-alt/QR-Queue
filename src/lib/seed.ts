import type { Site, StaffAccount } from './types';

export const SITES: Site[] = [
  {
    id: 'site-1',
    name: 'Cơ sở 1 · Hà Nội',
    rooms: [
      { id: 'room-1', siteId: 'site-1', name: 'Phòng Cổ điển', avgMinutes: 7 },
      { id: 'room-2', siteId: 'site-1', name: 'Phòng Retro', avgMinutes: 8 },
      { id: 'room-3', siteId: 'site-1', name: 'Phòng Pastel', avgMinutes: 6 },
      { id: 'room-4', siteId: 'site-1', name: 'Phòng Vintage', avgMinutes: 9 },
      { id: 'room-5', siteId: 'site-1', name: 'Phòng VIP', avgMinutes: 10 },
    ],
  },
  {
    id: 'site-2',
    name: 'Cơ sở 2 · Đà Nẵng',
    rooms: [
      { id: 's2-r1', siteId: 'site-2', name: 'Phòng Minimal', avgMinutes: 7 },
      { id: 's2-r2', siteId: 'site-2', name: 'Phòng Y2K', avgMinutes: 8 },
      { id: 's2-r3', siteId: 'site-2', name: 'Phòng Film', avgMinutes: 6 },
      { id: 's2-r4', siteId: 'site-2', name: 'Phòng Cổ điển', avgMinutes: 9 },
    ],
  },
  {
    id: 'site-3',
    name: 'Cơ sở 3 · TP.HCM',
    rooms: [
      { id: 's3-r1', siteId: 'site-3', name: 'Phòng Saigon', avgMinutes: 7 },
      { id: 's3-r2', siteId: 'site-3', name: 'Phòng Neon', avgMinutes: 8 },
      { id: 's3-r3', siteId: 'site-3', name: 'Phòng Indie', avgMinutes: 6 },
      { id: 's3-r4', siteId: 'site-3', name: 'Phòng VIP', avgMinutes: 10 },
    ],
  },
  {
    id: 'site-4',
    name: 'Cơ sở 4 · Hải Phòng',
    rooms: [
      { id: 's4-r1', siteId: 'site-4', name: 'Phòng Biển', avgMinutes: 7 },
      { id: 's4-r2', siteId: 'site-4', name: 'Phòng Film', avgMinutes: 8 },
      { id: 's4-r3', siteId: 'site-4', name: 'Phòng Pastel', avgMinutes: 6 },
      { id: 's4-r4', siteId: 'site-4', name: 'Phòng Retro', avgMinutes: 9 },
    ],
  },
];

export const STAFF: StaffAccount[] = [
  { id: 'staff-1', siteId: 'site-1', phone: '0900000001', password: '123456', name: 'Minh Anh' },
  { id: 'staff-2', siteId: 'site-2', phone: '0900000002', password: '123456', name: 'Thu Hà' },
  { id: 'staff-3', siteId: 'site-3', phone: '0900000003', password: '123456', name: 'Quốc Bảo' },
  { id: 'staff-4', siteId: 'site-4', phone: '0900000004', password: '123456', name: 'Ngọc Linh' },
];

export function getSite(siteId: string): Site | undefined {
  return SITES.find((s) => s.id === siteId);
}

export function getRoom(siteId: string, roomId: string) {
  const site = getSite(siteId);
  return site?.rooms.find((r) => r.id === roomId);
}

export function getStaffBySite(siteId: string) {
  return STAFF.find((s) => s.siteId === siteId);
}
