import { Link, useParams } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import Stars from '../../components/Stars';
import { clearCustomerTicket, useTicket } from '../../lib/store';

export default function ThanksPage() {
  const { siteId = '', ticketId = '' } = useParams();
  const ticket = useTicket(ticketId);

  return (
    <AppShell back={{ to: '/' }}>
      <div className="mx-auto max-w-lg text-center">
        <div className="text-xs uppercase tracking-[0.4em] text-gold/60">Cảm ơn bạn</div>
        <h1 className="mt-2 font-display text-4xl text-foil">Hẹn gặp lại tại Linh Linh</h1>
        <p className="mt-3 text-gold/70">
          Cảm ơn bạn đã ghé thăm Linh Linh Photobooth. Hy vọng bạn có một buổi chụp thật ưng ý!
        </p>

        {ticket?.rating && (
          <div className="panel mx-auto mt-6 inline-flex flex-col items-center gap-2 px-6 py-4">
            <div className="text-xs uppercase tracking-[0.3em] text-gold/60">Đánh giá của bạn</div>
            <Stars value={ticket.rating} readOnly />
            {ticket.feedback && <div className="text-sm text-gold/80">“{ticket.feedback}”</div>}
          </div>
        )}

        <div className="mt-8">
          <div className="text-xs uppercase tracking-[0.3em] text-gold/60">Kết nối với Linh Linh</div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <a className="btn btn-ghost" href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
            <a className="btn btn-ghost" href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a>
            <a className="btn btn-ghost" href="https://tiktok.com" target="_blank" rel="noreferrer">TikTok</a>
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-2">
          <Link
            to={`/s/${siteId}/rooms`}
            className="btn btn-primary"
            onClick={clearCustomerTicket}
          >
            Đặt thêm lượt mới
          </Link>
          <Link to="/" className="btn btn-ghost" onClick={clearCustomerTicket}>
            Về trang chủ
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
