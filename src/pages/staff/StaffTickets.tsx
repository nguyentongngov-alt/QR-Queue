import { useEffect, useMemo, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import StaffHeader from '../../components/StaffHeader';
import SwipeRow from '../../components/SwipeRow';
import { getRoom, getSite } from '../../lib/seed';
import {
  setStatus,
  useStaffSession,
  useTickets,
} from '../../lib/store';
import {
  STATUS_CHIP,
  STATUS_LABEL,
  fmtDateTime,
  fmtTime,
  ticketCode,
} from '../../lib/format';
import type { Ticket, TicketStatus } from '../../lib/types';

const TABS: { key: 'all' | TicketStatus; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'called', label: 'Đã đến lượt' },
  { key: 'waiting', label: 'Đang chờ' },
  { key: 'shooting', label: 'Đang chụp' },
  { key: 'done', label: 'Hoàn thành' },
  { key: 'cancelled', label: 'Đã huỷ' },
];

export default function StaffTickets() {
  const session = useStaffSession();
  const [params, setParams] = useSearchParams();
  const tickets = useTickets();

  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('all');
  const [q, setQ] = useState('');
  const [openAdvanced, setOpenAdvanced] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [statusFilter, setStatusFilter] = useState<Set<TicketStatus>>(new Set());
  const [page, setPage] = useState(1);
  const [confirmCancel, setConfirmCancel] = useState<Ticket | null>(null);

  const pageSize = 10;

  const roomFilter = params.get('room') ?? '';

  useEffect(() => {
    setPage(1);
  }, [tab, q, from, to, statusFilter, roomFilter]);

  if (!session) return <Navigate to="/staff/login" replace />;
  const site = getSite(session.siteId)!;

  const mineOnly = tickets.filter((t) => t.siteId === site.id);

  const filtered = useMemo(() => {
    const norm = q.trim().toLowerCase();
    const fromTs = from ? new Date(from).getTime() : null;
    const toTs = to ? new Date(to).getTime() + 86400000 - 1 : null;
    return mineOnly
      .filter((t) => (roomFilter ? t.roomId === roomFilter : true))
      .filter((t) => (tab === 'all' ? true : t.status === tab))
      .filter((t) => (statusFilter.size === 0 ? true : statusFilter.has(t.status)))
      .filter((t) => (fromTs != null ? t.createdAt >= fromTs : true))
      .filter((t) => (toTs != null ? t.createdAt <= toTs : true))
      .filter((t) => (norm ? (t.name ?? '').toLowerCase().includes(norm) || (t.phone ?? '').includes(norm) : true))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [mineOnly, tab, q, from, to, statusFilter, roomFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  const clearRoomFilter = () => {
    const next = new URLSearchParams(params);
    next.delete('room');
    setParams(next);
  };

  const toggleStatus = (s: TicketStatus) => {
    setStatusFilter((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s); else next.add(s);
      return next;
    });
  };

  return (
    <AppShell back={{ to: '/staff' }} right={<StaffHeader />} narrow={false}>
      <div>
        <div className="text-xs uppercase tracking-[0.3em] text-gold/60">{site.name}</div>
        <h1 className="mt-1 font-display text-3xl text-foil">Danh sách lượt chụp</h1>
      </div>

      {/* Search + filter actions */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <input
            className="field !pl-10"
            placeholder="Tìm theo tên khách / SĐT"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <svg className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gold/60" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
          </svg>
        </div>
        <button className="btn btn-ghost" onClick={() => setOpenAdvanced((v) => !v)}>
          Bộ lọc nâng cao
          {statusFilter.size + (from ? 1 : 0) + (to ? 1 : 0) > 0 && (
            <span className="ml-1 rounded-full bg-gold/20 px-2 text-xs">{statusFilter.size + (from ? 1 : 0) + (to ? 1 : 0)}</span>
          )}
        </button>
        {roomFilter && (
          <button className="chip chip-waiting !px-3 !py-1.5" onClick={clearRoomFilter}>
            Phòng: {getRoom(site.id, roomFilter)?.name ?? roomFilter} ✕
          </button>
        )}
      </div>

      {openAdvanced && (
        <div className="panel mt-3 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <div className="mb-1 text-xs uppercase tracking-widest text-gold/60">Từ ngày</div>
              <input type="date" className="field" value={from} onChange={(e) => setFrom(e.target.value)} />
            </label>
            <label className="block">
              <div className="mb-1 text-xs uppercase tracking-widest text-gold/60">Đến ngày</div>
              <input type="date" className="field" value={to} onChange={(e) => setTo(e.target.value)} />
            </label>
          </div>
          <div className="mt-3">
            <div className="mb-1 text-xs uppercase tracking-widest text-gold/60">Trạng thái</div>
            <div className="flex flex-wrap gap-2">
              {(['waiting', 'called', 'shooting', 'done', 'cancelled'] as TicketStatus[]).map((s) => (
                <button
                  key={s}
                  onClick={() => toggleStatus(s)}
                  className={`chip ${statusFilter.has(s) ? STATUS_CHIP[s] : 'chip chip-waiting opacity-60'}`}
                >
                  {STATUS_LABEL[s]}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              className="btn btn-ghost"
              onClick={() => {
                setFrom('');
                setTo('');
                setStatusFilter(new Set());
              }}
            >
              Xoá bộ lọc
            </button>
            <button className="btn btn-primary" onClick={() => setOpenAdvanced(false)}>
              Áp dụng
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-4 flex flex-wrap gap-1 rounded-full border border-gold/15 bg-ink-deep/60 p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-3 py-1.5 text-sm ${tab === t.key ? 'bg-gold text-ink' : 'text-gold/80 hover:text-gold'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Mobile cards */}
      <div className="mt-4 grid gap-2 sm:hidden">
        {pageItems.length === 0 && <EmptyState />}
        {pageItems.map((t) => {
          const room = getRoom(site.id, t.roomId);
          const canCancel = t.status === 'waiting' || t.status === 'called';
          return (
            <SwipeRow
              key={t.id}
              disabled={!canCancel}
              onSwipeLeft={() => setConfirmCancel(t)}
              actionLabel="Huỷ lượt"
            >
              <div className="panel p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-gold/60">{room?.name ?? t.roomId}</div>
                    <div className="mt-0.5 text-lg font-semibold text-gold">
                      {ticketCode(t.number)} {t.name && <span className="ml-1 text-sm font-normal text-gold/80">· {t.name}</span>}
                    </div>
                    {t.phone && <div className="text-xs text-gold/60">{t.phone}</div>}
                  </div>
                  <span className={STATUS_CHIP[t.status]}>{STATUS_LABEL[t.status]}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="text-xs text-gold/60">Nhận lúc {fmtDateTime(t.createdAt)}</div>
                  <div className="flex gap-2">
                    {(t.status === 'waiting' || t.status === 'called') && (
                      <button className="btn btn-primary !py-1.5 !px-3 text-sm" onClick={() => setStatus(t.id, 'done')}>
                        Hoàn thành
                      </button>
                    )}
                    {t.status === 'shooting' && (
                      <button className="btn btn-primary !py-1.5 !px-3 text-sm" onClick={() => setStatus(t.id, 'done')}>
                        Hoàn thành
                      </button>
                    )}
                  </div>
                </div>
                {canCancel && <div className="mt-2 text-[11px] text-gold/40">Vuốt sang trái để huỷ</div>}
              </div>
            </SwipeRow>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="mt-4 hidden overflow-hidden rounded-2xl border border-gold/15 bg-ink-deep/50 sm:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-ink-soft/60 text-left text-gold/70">
              <th className="px-4 py-3 font-medium">STT</th>
              <th className="px-4 py-3 font-medium">Tên khách</th>
              <th className="px-4 py-3 font-medium">SĐT</th>
              <th className="px-4 py-3 font-medium">Phòng</th>
              <th className="px-4 py-3 font-medium">Thời gian</th>
              <th className="px-4 py-3 font-medium">Trạng thái</th>
              <th className="px-4 py-3 font-medium text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gold/60">
                  Không có lượt nào khớp bộ lọc.
                </td>
              </tr>
            )}
            {pageItems.map((t) => {
              const room = getRoom(site.id, t.roomId);
              const canCancel = t.status === 'waiting' || t.status === 'called';
              const canComplete = t.status === 'waiting' || t.status === 'called' || t.status === 'shooting';
              return (
                <tr key={t.id} className="border-t border-gold/10 hover:bg-gold/5">
                  <td className="px-4 py-3 font-mono text-gold">{ticketCode(t.number)}</td>
                  <td className="px-4 py-3 text-gold">{t.name ?? <span className="text-gold/50">— Khách vãng lai —</span>}</td>
                  <td className="px-4 py-3 text-gold/80">{t.phone ?? '—'}</td>
                  <td className="px-4 py-3 text-gold/80">{room?.name ?? t.roomId}</td>
                  <td className="px-4 py-3 text-gold/80">{fmtTime(t.createdAt)} · {fmtDateTime(t.createdAt).split(' · ')[1]}</td>
                  <td className="px-4 py-3"><span className={STATUS_CHIP[t.status]}>{STATUS_LABEL[t.status]}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {canComplete && (
                        <button className="btn btn-primary !py-1.5 !px-3 text-xs" onClick={() => setStatus(t.id, 'done')}>
                          Hoàn thành
                        </button>
                      )}
                      {canCancel && (
                        <button className="btn btn-danger !py-1.5 !px-3 text-xs" onClick={() => setConfirmCancel(t)}>
                          Huỷ
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {filtered.length > pageSize && (
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="text-xs text-gold/60">
            Hiển thị {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} / {filtered.length}
          </div>
          <div className="flex gap-1">
            <button className="btn btn-ghost !py-1.5 !px-3 text-sm" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              ← Trở về
            </button>
            <div className="flex items-center px-2 text-sm text-gold/80">{page} / {pageCount}</div>
            <button className="btn btn-ghost !py-1.5 !px-3 text-sm" disabled={page === pageCount} onClick={() => setPage((p) => Math.min(pageCount, p + 1))}>
              Tiếp theo →
            </button>
          </div>
        </div>
      )}

      {confirmCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="panel w-full max-w-md p-5">
            <div className="font-display text-xl text-foil">Huỷ lượt {ticketCode(confirmCancel.number)}?</div>
            <p className="mt-2 text-sm text-gold/70">Hành động này không thể hoàn tác.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn btn-ghost" onClick={() => setConfirmCancel(null)}>Không</button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  setStatus(confirmCancel.id, 'cancelled');
                  setConfirmCancel(null);
                }}
              >
                Huỷ lượt
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function EmptyState() {
  return (
    <div className="panel py-10 text-center text-sm text-gold/60">
      Không có lượt nào khớp bộ lọc.
    </div>
  );
}
