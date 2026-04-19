import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import QRScanner from '../components/QRScanner';
import { SITES } from '../lib/seed';

export default function Home() {
  const [scanning, setScanning] = useState(false);
  const navigate = useNavigate();

  const handleDecoded = (text: string) => {
    try {
      const url = new URL(text);
      navigate(url.pathname);
    } catch {
      // If payload is a path, try to navigate directly
      if (text.startsWith('/')) navigate(text);
      else alert('Mã QR không hợp lệ');
    }
  };

  return (
    <AppShell>
      <section className="text-center">
        <div className="mx-auto max-w-xl">
          <div className="text-xs uppercase tracking-[0.4em] text-gold/60">Hệ thống xếp hàng QR</div>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl leading-tight">
            <span className="text-foil">Chụp đẹp, đợi ít —</span>
            <br />
            quét QR lấy số ngay.
          </h1>
          <p className="mt-4 text-gold/70">
            Chào mừng đến với Linh Linh Photobooth. Quét mã QR tại quầy để chọn phòng và nhận số thứ tự.
            Mọi cập nhật sẽ hiện trên màn hình của bạn — không cần xếp hàng chờ đợi.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button className="btn btn-primary" onClick={() => setScanning((v) => !v)}>
              {scanning ? 'Đóng camera' : 'Quét mã QR'}
            </button>
            <Link to="/s/site-1/rooms" className="btn btn-ghost">
              Xem demo khách hàng
            </Link>
            <Link to="/staff/login" className="btn btn-ghost">
              Đăng nhập nhân viên
            </Link>
          </div>

          {scanning && (
            <div className="mt-6 text-left">
              <QRScanner onDecoded={handleDecoded} onClose={() => setScanning(false)} />
            </div>
          )}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-sm uppercase tracking-[0.3em] text-gold/60">Chọn cơ sở</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SITES.map((s) => (
            <Link
              key={s.id}
              to={`/s/${s.id}/rooms`}
              className="panel panel-hover flex items-center justify-between gap-3 p-4 no-underline"
            >
              <div>
                <div className="text-lg font-semibold text-gold">{s.name}</div>
                <div className="text-xs text-gold/60">{s.rooms.length} phòng · sẵn sàng đón khách</div>
              </div>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFEACF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-3 sm:grid-cols-3">
        {[
          { title: 'Quét QR', desc: 'Mở camera, quét mã tại quầy hoặc bàn chờ.' },
          { title: 'Lấy số', desc: 'Nhận số thứ tự & theo dõi lượt trên điện thoại.' },
          { title: 'Đánh giá', desc: 'Đánh giá trải nghiệm và tích điểm thành viên.' },
        ].map((x) => (
          <div key={x.title} className="panel p-4">
            <div className="text-gold font-semibold">{x.title}</div>
            <div className="mt-1 text-sm text-gold/70">{x.desc}</div>
          </div>
        ))}
      </section>

      <section className="mt-12 panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm uppercase tracking-[0.3em] text-gold/60">Màn hình hiển thị TV</div>
            <div className="mt-1 text-lg text-gold">Xem các phòng đang hoạt động theo thời gian thực</div>
          </div>
          <Link to="/tv/s/site-1" className="btn btn-ghost">Mở màn hình TV</Link>
        </div>
      </section>
    </AppShell>
  );
}
