import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Logo from '../components/Logo';
import { getSite } from '../lib/seed';
import { getCurrentShootingOrCalled, getTicketsByRoom, useTickets } from '../lib/store';
import { STATUS_CHIP, STATUS_LABEL, fmtTime, ticketCode } from '../lib/format';

export default function TvDisplay() {
  const { siteId = '' } = useParams();
  const site = getSite(siteId);
  useTickets();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!site) {
    return (
      <div className="app-bg flex min-h-screen items-center justify-center">
        <div className="text-gold/70">Không tìm thấy cơ sở.</div>
      </div>
    );
  }

  const rooms = site.rooms.slice(0, 6);

  return (
    <div className="app-bg flex min-h-screen flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-gold/10 px-6 py-4">
        <div className="flex items-center gap-4">
          <Logo size={54} />
          <div className="hidden sm:block">
            <div className="text-xs uppercase tracking-[0.35em] text-gold/60">{site.name}</div>
            <div className="text-xl text-gold">Bảng điện tử xếp hàng</div>
          </div>
        </div>
        <div className="text-right">
          <div className="font-display text-4xl text-foil tabular-nums">{fmtTime(now)}</div>
          <Link to="/" className="text-xs text-gold/50 hover:text-gold">← Trang chủ</Link>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6">
        <div className="grid h-full gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 auto-rows-fr">
          {rooms.map((room) => {
            const current = getCurrentShootingOrCalled(site.id, room.id);
            const waiting = getTicketsByRoom(site.id, room.id)
              .filter((t) => t.status === 'waiting')
              .sort((a, b) => a.number - b.number)
              .slice(0, 3);
            return (
              <div key={room.id} className="panel flex flex-col p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-[0.3em] text-gold/60">Phòng</div>
                    <div className="mt-0.5 font-display text-2xl text-gold">{room.name}</div>
                  </div>
                  {current && <span className={`${STATUS_CHIP[current.status]} !text-xs`}>{STATUS_LABEL[current.status]}</span>}
                </div>

                <div className="mt-4 flex-1 rounded-xl border border-gold/15 bg-ink-deep/60 p-4 text-center">
                  {current ? (
                    <>
                      <div className="text-xs uppercase tracking-[0.3em] text-gold/60">Đang phục vụ</div>
                      <div className={`mt-1 font-display text-6xl text-foil ${current.status === 'called' ? 'animate-pulse-slow' : ''}`}>
                        {ticketCode(current.number)}
                      </div>
                      {current.name && <div className="mt-1 text-sm text-gold/80">{current.name}</div>}
                    </>
                  ) : (
                    <>
                      <div className="text-xs uppercase tracking-[0.3em] text-gold/60">Sẵn sàng</div>
                      <div className="mt-1 font-display text-5xl text-gold/70">—</div>
                      <div className="text-xs text-gold/50">Chưa có lượt</div>
                    </>
                  )}
                </div>

                <div className="mt-3">
                  <div className="mb-1 text-[11px] uppercase tracking-[0.25em] text-gold/50">Sắp tới</div>
                  <div className="flex flex-wrap gap-1">
                    {waiting.length === 0 && <span className="text-xs text-gold/50">—</span>}
                    {waiting.map((t) => (
                      <span key={t.id} className="rounded-md border border-gold/20 bg-ink-deep/60 px-2 py-1 font-mono text-xs text-gold/80">
                        {ticketCode(t.number)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-gold/10 px-6 py-3 text-center text-xs text-gold/50">
        Cập nhật theo thời gian thực · Linh Linh Photobooth
      </footer>
    </div>
  );
}
