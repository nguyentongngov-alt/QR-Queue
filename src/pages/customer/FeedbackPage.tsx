import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import Stars from '../../components/Stars';
import { submitFeedback, useTicket } from '../../lib/store';

export default function FeedbackPage() {
  const { siteId = '', ticketId = '' } = useParams();
  const ticket = useTicket(ticketId);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const navigate = useNavigate();

  if (!ticket) {
    return (
      <AppShell back={{ to: `/s/${siteId}/rooms` }}>
        <div className="mt-10 text-center text-gold/70">Không tìm thấy lượt.</div>
      </AppShell>
    );
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitFeedback(ticket.id, rating, feedback.trim() || undefined);
    navigate(`/s/${siteId}/t/${ticket.id}/thanks`);
  };

  return (
    <AppShell back={{ to: `/s/${siteId}/t/${ticket.id}` }}>
      <div className="mx-auto max-w-lg text-center">
        <h1 className="font-display text-3xl text-foil">Buổi chụp của bạn thế nào?</h1>
        <p className="mt-2 text-sm text-gold/70">Chia sẻ cảm nhận để Linh Linh phục vụ tốt hơn.</p>

        <form onSubmit={onSubmit} className="panel mt-6 p-6 text-left">
          <div className="flex flex-col items-center">
            <div className="text-sm uppercase tracking-[0.3em] text-gold/60">Chất lượng</div>
            <div className="mt-3"><Stars value={rating} onChange={setRating} size={44} /></div>
            <div className="mt-2 text-xs text-gold/60">{rating}/5 sao</div>
          </div>

          <label className="mt-6 block">
            <div className="mb-1 text-sm text-gold/80">Nhận xét (tuỳ chọn)</div>
            <textarea
              className="field min-h-[110px]"
              placeholder="Điều bạn thích / góp ý cải thiện…"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
          </label>

          <div className="mt-5 flex justify-end gap-2">
            <button type="submit" className="btn btn-primary">Gửi đánh giá</button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
