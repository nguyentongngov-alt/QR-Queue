import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import QRImage from '../../components/QRImage';
import { getSite } from '../../lib/seed';
import { createTicket, estimatedReadyAt, roomWaitingCount, useTickets } from '../../lib/store';
import { fmtTime } from '../../lib/format';

export default function RoomsPage() {
  const { siteId = '' } = useParams();
  const site = getSite(siteId);
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);

  // Reactive re-render when tickets change
  useTickets();

  const rooms = useMemo(() => site?.rooms ?? [], [site]);

  if (!site) {
    return (
      <AppShell back={{ to: '/' }}>
        <div className="mt-10 text-center text-gold/70">Không tìm thấy cơ sở.</div>
      </AppShell>
    );
  }

  const handlePick = (roomId: string) => {
    setConfirming(roomId);
  };

  const handleConfirm = () => {
    if (!confirming) return;
    const ticket = createTicket({ siteId: site.id, roomId: confirming });
    navigate(`/s/${site.id}/t/${ticket.id}`);
  };

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <AppShell back={{ to: '/' }} right={
      <button className="btn btn-ghost !py-1.5 !px-3 text-sm" onClick={() => setShowQr((v) => !v)}>
        {showQr ? 'Ẩn QR' : 'Mã QR trang này'}
      </button>
    }>
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.3em] text-gold/60">{site.name}</div>
        <h1 className="mt-1 font-display text-3xl text-foil">Chọn phòng bạn muốn chụp</h1>
        <p className="mt-2 text-sm text-gold/70">
          Nhấn vào phòng để lấy số. Bạn có thể theo dõi lượt của mình trên điện thoại sau khi nhận số.
        </p>
      </div>

      {showQr && (
        <div className="panel mb-6 flex items-center gap-4 p-4">
          <QRImage value={currentUrl} size={150} />
          <div>
            <div className="text-sm font-semibold text-gold">Quét để mở trang này</div>
            <div className="mt-1 break-all text-xs text-gold/60">{currentUrl}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {rooms.map((r) => {
          const waiting = roomWaitingCount(site.id, r.id);
          const readyAt = estimatedReadyAt(site.id, r.id, r.avgMinutes);
          return (
            <button
              key={r.id}
              onClick={() => handlePick(r.id)}
              className="panel panel-hover text-left p-5 no-underline"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs uppercase tracking-widest text-gold/50">Phòng chụp</div>
                  <div className="mt-1 text-xl font-semibold text-gold">{r.name}</div>
                </div>
                <div className="chip chip-waiting">{waiting} đang chờ</div>
              </div>
              <div className="mt-4 flex items-end justify-between">
                <div className="text-xs text-gold/60">
                  <div>Nhận phòng sớm nhất</div>
                  <div className="mt-0.5 text-base text-gold">~ {fmtTime(readyAt)}</div>
                </div>
                <div className="inline-flex items-center gap-1 text-sm text-gold/80">
                  Lấy số
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6"/></svg>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {confirming && (
        <ConfirmDialog
          roomName={rooms.find((r) => r.id === confirming)?.name ?? ''}
          onCancel={() => setConfirming(null)}
          onConfirm={handleConfirm}
        />
      )}

      <div className="mt-8 text-center">
        <Link to={`/tv/s/${site.id}`} className="text-sm text-gold/60 underline underline-offset-4 hover:text-gold">
          Xem màn hình TV của cơ sở này →
        </Link>
      </div>
    </AppShell>
  );
}

function ConfirmDialog({
  roomName,
  onCancel,
  onConfirm,
}: {
  roomName: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="panel w-full max-w-md p-5">
        <div className="font-display text-xl text-foil">Xác nhận lấy số</div>
        <p className="mt-2 text-sm text-gold/70">
          Bạn sẽ lấy số cho <span className="font-semibold text-gold">{roomName}</span>. Tiếp tục?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn btn-ghost" onClick={onCancel}>
            Huỷ
          </button>
          <button className="btn btn-primary" onClick={onConfirm}>
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
}
