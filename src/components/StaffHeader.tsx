import { useNavigate } from 'react-router-dom';
import { getSite, STAFF } from '../lib/seed';
import { logoutStaff, useStaffSession } from '../lib/store';

export default function StaffHeader() {
  const session = useStaffSession();
  const navigate = useNavigate();
  const staff = STAFF.find((s) => s.id === session?.staffId);
  const site = session ? getSite(session.siteId) : null;
  if (!session || !staff || !site) return null;
  return (
    <div className="flex items-center gap-3">
      <div className="text-right leading-tight">
        <div className="text-xs uppercase tracking-[0.25em] text-gold/60">{site.name}</div>
        <div className="text-sm font-semibold text-gold">{staff.name}</div>
      </div>
      <button
        className="btn btn-ghost !py-1.5 !px-3 text-sm"
        onClick={() => {
          logoutStaff();
          navigate('/staff/login');
        }}
      >
        Đăng xuất
      </button>
    </div>
  );
}
