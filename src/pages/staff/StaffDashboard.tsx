import { Link, Navigate } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import StaffHeader from '../../components/StaffHeader';
import { getSite, STAFF } from '../../lib/seed';
import { roomWaitingCount, useStaffSession, useTickets } from '../../lib/store';

export default function StaffDashboard() {
  const session = useStaffSession();
  useTickets();
  if (!session) return <Navigate to="/staff/login" replace />;
  const site = getSite(session.siteId)!;
  const staff = STAFF.find((s) => s.id === session.staffId)!;

  const totalWaiting = site.rooms.reduce((sum, r) => sum + roomWaitingCount(site.id, r.id), 0);

  return (
    <AppShell back={{ to: '/' }} right={<StaffHeader />}>
      <div>
        <div className="text-xs uppercase tracking-[0.3em] text-gold/60">{site.name}</div>
        <h1 className="mt-1 font-display text-3xl text-foil">Xin chào, {staff.name}</h1>
        <p className="mt-1 text-sm text-gold/70">Quản lý lượt chụp và phòng của cơ sở.</p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <StatCard label="Tổng số phòng" value={site.rooms.length} />
        <StatCard label="Đang chờ/Đang chụp" value={totalWaiting} />
        <StatCard label="Nhân viên" value={staff.name} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/staff/tickets" className="panel panel-hover p-5 no-underline">
          <div className="text-sm uppercase tracking-[0.3em] text-gold/60">Menu</div>
          <div className="mt-1 text-xl font-semibold text-gold">Danh sách lượt chụp</div>
          <p className="mt-1 text-sm text-gold/70">Xem, tìm kiếm, lọc và xử lý lượt chụp.</p>
        </Link>
        <Link to="/staff/rooms" className="panel panel-hover p-5 no-underline">
          <div className="text-sm uppercase tracking-[0.3em] text-gold/60">Menu</div>
          <div className="mt-1 text-xl font-semibold text-gold">Danh sách phòng</div>
          <p className="mt-1 text-sm text-gold/70">Mở phòng để xem và gọi lượt tiếp theo.</p>
        </Link>
      </div>

      <div className="mt-6 panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm uppercase tracking-[0.3em] text-gold/60">Màn hình TV</div>
            <div className="mt-1 text-lg text-gold">Hiển thị {site.rooms.length} phòng của cơ sở này</div>
          </div>
          <Link to={`/tv/s/${site.id}`} className="btn btn-ghost">Mở màn hình TV</Link>
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="panel p-4">
      <div className="text-xs uppercase tracking-[0.3em] text-gold/60">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-foil">{value}</div>
    </div>
  );
}
