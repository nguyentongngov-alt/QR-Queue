import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import { registerLoyalty, useTicket } from '../../lib/store';

export default function LoyaltyPage() {
  const { siteId = '', ticketId = '' } = useParams();
  const ticket = useTicket(ticketId);
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState<string | null>(null);

  if (!ticket) {
    return (
      <AppShell back={{ to: `/s/${siteId}/rooms` }}>
        <div className="mt-10 text-center text-gold/70">Không tìm thấy lượt.</div>
      </AppShell>
    );
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr('Vui lòng nhập họ tên.');
    if (!/^0\d{8,10}$/.test(phone.trim())) return setErr('Số điện thoại không hợp lệ.');
    registerLoyalty(ticket.id, name, phone);
    navigate(`/s/${siteId}/t/${ticket.id}`);
  };

  return (
    <AppShell back={{ to: `/s/${siteId}/t/${ticket.id}` }}>
      <div className="mx-auto max-w-md">
        <h1 className="font-display text-3xl text-foil">Đăng ký tích điểm</h1>
        <p className="mt-2 text-sm text-gold/70">
          Để lại tên và số điện thoại để tích điểm mỗi lần chụp. Hoàn toàn tự nguyện.
        </p>

        <form onSubmit={onSubmit} className="panel mt-5 p-5 space-y-4">
          <label className="block">
            <div className="mb-1 text-sm text-gold/80">Họ và tên</div>
            <input className="field" placeholder="Nguyễn Văn A" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block">
            <div className="mb-1 text-sm text-gold/80">Số điện thoại</div>
            <input
              className="field"
              placeholder="09xxxxxxxx"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          {err && <div className="text-sm text-red-300">{err}</div>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
              Bỏ qua
            </button>
            <button type="submit" className="btn btn-primary">
              Đăng ký
            </button>
          </div>
        </form>

        <div className="mt-4 text-center text-xs text-gold/50">
          Dữ liệu demo được lưu cục bộ trên thiết bị của bạn.
        </div>
      </div>
    </AppShell>
  );
}
