import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import QRImage from '../../components/QRImage';
import { getRoom, getSite } from '../../lib/seed';
import {
  createTicket,
  getTicketsByRoom,
  setStatus,
  useTicket,
  useTickets,
} from '../../lib/store';
import { fmtTime, ticketCode } from '../../lib/format';

export default function RoomPage() {
  const { siteId = '', roomId, ticketId } = useParams();
  const site = getSite(siteId);
  const navigate = useNavigate();
  useTickets(); // subscribe

  // If only roomId given, create a ticket on mount (simulate "scan QR at room")
  const [createdId, setCreatedId] = useState<string | null>(null);
  const creatingRef = useRef(false);
  useEffect(() => {
    if (ticketId) return;
    if (!roomId || !site) return;
    if (createdId || creatingRef.current) return;
    creatingRef.current = true;
    const t = createTicket({ siteId: site.id, roomId });
    setCreatedId(t.id);
    navigate(`/s/${site.id}/t/${t.id}`, { replace: true });
  }, [site, roomId, ticketId, createdId, navigate]);

  const ticket = useTicket(ticketId ?? createdId);
  const room = useMemo(() => {
    if (!site) return null;
    if (ticket) return getRoom(site.id, ticket.roomId) ?? null;
    if (roomId) return getRoom(site.id, roomId) ?? null;
    return null;
  }, [site, roomId, ticket]);

  if (!site || !room) {
    return (
      <AppShell back={{ to: '/' }}>
        <div className="mt-10 text-center text-gold/70">Không tìm thấy phòng.</div>
      </AppShell>
    );
  }

  if (!ticket) {
    return (
      <AppShell back={{ to: `/s/${site.id}/rooms` }}>
        <div className="mt-10 text-center text-gold/70">Đang tạo số…</div>
      </AppShell>
    );
  }

  return (
    <AppShell back={{ to: `/s/${site.id}/rooms` }}>
      {ticket.status === 'waiting' && <WaitingView site={site.name} room={room.name} ticket={ticket} />}
      {ticket.status === 'called' && <CalledView site={site.name} room={room.name} ticket={ticket} />}
      {ticket.status === 'shooting' && <ShootingView site={site.name} room={room.name} ticket={ticket} />}
      {ticket.status === 'done' && (
        <DoneLink
          onFeedback={() => navigate(`/s/${site.id}/t/${ticket.id}/feedback`)}
          onThanks={() => navigate(`/s/${site.id}/t/${ticket.id}/thanks`)}
          hasRating={typeof ticket.rating === 'number'}
        />
      )}
      {ticket.status === 'cancelled' && <CancelledView onNew={() => navigate(`/s/${site.id}/rooms`)} />}
    </AppShell>
  );
}

/* ---------------- sub views ---------------- */

function TicketHeader({ site, room, number, name }: { site: string; room: string; number: number; name?: string }) {
  return (
    <div className="text-center">
      <div className="text-xs uppercase tracking-[0.3em] text-gold/60">{site} · {room}</div>
      <div className="mt-2 font-display text-[88px] leading-none text-foil">{ticketCode(number)}</div>
      {name && <div className="mt-2 text-gold/80">Xin chào, <span className="font-semibold text-gold">{name}</span></div>}
    </div>
  );
}

function WaitingView({
  site,
  room,
  ticket,
}: {
  site: string;
  room: string;
  ticket: NonNullable<ReturnType<typeof useTicket>>;
}) {
  const navigate = useNavigate();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const queueAhead = useAheadCount(ticket);
  const qrUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div>
      <TicketHeader site={site} room={room} number={ticket.number} name={ticket.name} />

      <div className="mt-6 panel p-5 text-center">
        <div className="text-sm uppercase tracking-[0.3em] text-gold/60">Đang chờ</div>
        <div className="mt-1 text-2xl text-gold">
          Còn <span className="font-semibold text-foil">{queueAhead}</span> lượt trước bạn
        </div>
        <div className="mt-1 text-sm text-gold/60">Nhận số lúc {fmtTime(ticket.createdAt)}</div>
      </div>

      {!ticket.name && (
        <div className="mt-6 panel p-5">
          <div className="text-sm uppercase tracking-[0.3em] text-gold/60">Tích điểm thành viên</div>
          <div className="mt-1 text-gold">
            Đăng ký tên & số điện thoại để tích điểm mỗi lần chụp. Không bắt buộc.
          </div>
          <Link to={`/s/${ticket.siteId}/t/${ticket.id}/loyalty`} className="btn btn-primary mt-4">
            Đăng ký tích điểm
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="panel p-5 flex items-center gap-4">
          <QRImage value={qrUrl} size={132} />
          <div>
            <div className="text-sm font-semibold text-gold">Lưu lại mã QR</div>
            <div className="mt-1 text-xs text-gold/60">
              Dùng để mở lại trang này trên thiết bị khác, hoặc đưa nhân viên khi cần.
            </div>
          </div>
        </div>
        <div className="panel p-5">
          <div className="text-sm font-semibold text-gold">Thao tác</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              className="btn btn-ghost"
              onClick={() => navigate(`/tv/s/${ticket.siteId}`)}
            >
              Mở màn hình TV
            </button>
            <button
              className="btn btn-danger"
              onClick={() => setConfirmCancel(true)}
            >
              Huỷ lượt của tôi
            </button>
          </div>
        </div>
      </div>

      {confirmCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="panel w-full max-w-md p-5">
            <div className="font-display text-xl text-foil">Xác nhận huỷ lượt?</div>
            <p className="mt-2 text-sm text-gold/70">
              Bạn sẽ mất số {ticketCode(ticket.number)} cho {room}. Bạn có thể lấy số mới sau đó.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn btn-ghost" onClick={() => setConfirmCancel(false)}>
                Không
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  setStatus(ticket.id, 'cancelled');
                  setConfirmCancel(false);
                }}
              >
                Huỷ lượt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CalledView({
  site,
  room,
  ticket,
}: {
  site: string;
  room: string;
  ticket: NonNullable<ReturnType<typeof useTicket>>;
}) {
  return (
    <div>
      <TicketHeader site={site} room={room} number={ticket.number} name={ticket.name} />
      <div className="mt-6 panel p-6 text-center shadow-glow">
        <div className="text-sm uppercase tracking-[0.3em] text-gold">Đã đến lượt bạn</div>
        <div className="mt-2 text-3xl font-display text-foil animate-pulse-slow">Mời bạn vào phòng {room}</div>
        <p className="mt-2 text-sm text-gold/70">Xin mời đến quầy để nhân viên hướng dẫn.</p>
        <button
          className="btn btn-primary mt-5"
          onClick={() => setStatus(ticket.id, 'shooting')}
        >
          Tôi đã vào phòng, bắt đầu chụp
        </button>
      </div>
    </div>
  );
}

function ShootingView({
  site,
  room,
  ticket,
}: {
  site: string;
  room: string;
  ticket: NonNullable<ReturnType<typeof useTicket>>;
}) {
  const startedAt = ticket.startedAt ?? Date.now();
  const totalSeconds = 3 * 60; // 3-minute demo
  const [remain, setRemain] = useState(() => Math.max(0, totalSeconds - Math.floor((Date.now() - startedAt) / 1000)));

  useEffect(() => {
    const id = setInterval(() => {
      setRemain(Math.max(0, totalSeconds - Math.floor((Date.now() - startedAt) / 1000)));
    }, 500);
    return () => clearInterval(id);
  }, [startedAt]);

  const mm = String(Math.floor(remain / 60)).padStart(2, '0');
  const ss = String(remain % 60).padStart(2, '0');
  const pct = 1 - remain / totalSeconds;

  return (
    <div>
      <TicketHeader site={site} room={room} number={ticket.number} name={ticket.name} />
      <div className="mt-6 panel p-6 text-center">
        <div className="text-sm uppercase tracking-[0.3em] text-gold/70">Đang chụp</div>
        <div className="mt-2 font-display text-6xl text-foil tabular-nums">{mm}:{ss}</div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-ink-deep">
          <div
            className="h-full rounded-full bg-gold transition-[width] duration-500"
            style={{ width: `${Math.round(pct * 100)}%` }}
          />
        </div>
        <p className="mt-4 text-sm text-gold/70">Tận hưởng buổi chụp nhé! Hết giờ, nhân viên sẽ hỗ trợ bạn.</p>
        <div className="mt-5 flex justify-center gap-2">
          <button className="btn btn-primary" onClick={() => setStatus(ticket.id, 'done')}>
            Kết thúc & đánh giá
          </button>
        </div>
      </div>
    </div>
  );
}

function DoneLink({
  onFeedback,
  onThanks,
  hasRating,
}: {
  onFeedback: () => void;
  onThanks: () => void;
  hasRating: boolean;
}) {
  useEffect(() => {
    if (hasRating) onThanks();
    else onFeedback();
  }, [hasRating, onFeedback, onThanks]);
  return <div className="mt-10 text-center text-gold/70">Đang chuyển trang…</div>;
}

function CancelledView({ onNew }: { onNew: () => void }) {
  return (
    <div className="mt-10 text-center">
      <div className="font-display text-3xl text-foil">Lượt đã huỷ</div>
      <p className="mt-2 text-sm text-gold/70">Bạn có thể lấy số mới bất kỳ lúc nào.</p>
      <button className="btn btn-primary mt-5" onClick={onNew}>Lấy số mới</button>
    </div>
  );
}

/* ---------------- helpers ---------------- */

function useAheadCount(ticket: { siteId: string; roomId: string; number: number }) {
  const all = getTicketsByRoom(ticket.siteId, ticket.roomId);
  return all.filter(
    (t) =>
      (t.status === 'waiting' || t.status === 'called' || t.status === 'shooting') &&
      t.number < ticket.number
  ).length;
}
