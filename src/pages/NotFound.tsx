import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';

export default function NotFound() {
  return (
    <AppShell>
      <div className="mt-16 text-center">
        <div className="text-6xl font-display text-foil">404</div>
        <p className="mt-3 text-gold/70">Không tìm thấy trang bạn yêu cầu.</p>
        <Link className="btn btn-primary mt-6" to="/">
          Về trang chủ
        </Link>
      </div>
    </AppShell>
  );
}
