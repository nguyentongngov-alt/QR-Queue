import { Link, Navigate } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import StaffHeader from '../../components/StaffHeader';
import { getSite } from '../../lib/seed';
import {
  callNext,
  getCurrentShootingOrCalled,
  roomWaitingCount,
  setStatus,
  useStaffSession,
  useTickets,
} from '../../lib/store';
import { STATUS_CHIP, STATUS_LABEL, ticketCode } from '../../lib/format';

export default function StaffRooms() {
  const session = useStaffSession();
  useTickets();
  if (!session) return <Navigate to="/staff/login" replace />;
  const site = getSite(session.siteId)!;

  return (
    <AppShell back={{ to: '/staff' }} right={<StaffHeader />}>
      <div>
        <div className="text-xs uppercase tracking-[0.3em] text-gold/60">{site.name}</div>
        <h1 className="mt-1 font-display text-3xl text-foil">Danh sách phòng</h1>
        <p className="mt-1 text-sm text-gold/70">Gọi lượt tiếp theo hoặc hoàn thành lượt hiện tại.</p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {site.rooms.map((room) => {
          const current = getCurrentShootingOrCalled(site.id, room.id);
          const waiting = roomWaitingCount(site.id, room.id);
          return (
            <div key={room.id} className="panel p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs uppercase tracking-widest text-gold/50">Phòng chụp</div>
                  <div className="mt-1 text-lg font-semibold text-gold">{room.name}</div>
                </div>
                <div className="chip chip-waiting">{waiting} đang chờ</div>
              </div>

              <div className="mt-4 rounded-xl border border-gold/15 bg-ink-deep/60 p-3">
                {current ? (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs uppercase tracking-widest text-gold/50">Lượt hiện tại</div>
                      <div className="mt-0.5 text-xl font-semibold text-gold">
                        {ticketCode(current.number)} {current.name && <span className="ml-2 text-sm font-normal text-gold/80">{current.name}</span>}
                      </div>
                    </div>
                    <span className={STATUS_CHIP[current.status]}>{STATUS_LABEL[current.status]}</span>
                  </div>
                ) : (
                  <div className="text-sm text-gold/60">Chưa có lượt nào đang diễn ra.</div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  className="btn btn-primary"
                  disabled={!!current || waiting === 0}
                  onClick={() => callNext(site.id, room.id)}
                >
                  Gọi lượt tiếp theo
                </button>
                {current?.status === 'called' && (
                  <button className="btn btn-ghost" onClick={() => setStatus(current.id, 'shooting')}>
                    Bắt đầu chụp
                  </button>
                )}
                {current && (
                  <button className="btn btn-ghost" onClick={() => setStatus(current.id, 'done')}>
                    Hoàn thành
                  </button>
                )}
                <Link className="btn btn-ghost ml-auto" to={`/staff/tickets?room=${room.id}`}>
                  Xem lượt của phòng →
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
