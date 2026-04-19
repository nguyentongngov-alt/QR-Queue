import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import { STAFF } from '../../lib/seed';
import { loginStaff } from '../../lib/store';

export default function StaffLogin() {
  const [phone, setPhone] = useState('0900000001');
  const [password, setPassword] = useState('123456');
  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const session = loginStaff(phone, password);
    if (!session) return setErr('Số điện thoại hoặc mật khẩu không đúng.');
    navigate('/staff');
  };

  return (
    <AppShell back={{ to: '/' }}>
      <div className="mx-auto max-w-md">
        <div className="text-xs uppercase tracking-[0.3em] text-gold/60">Khu vực nhân viên</div>
        <h1 className="mt-1 font-display text-3xl text-foil">Đăng nhập</h1>
        <p className="mt-2 text-sm text-gold/70">Dùng tài khoản nhân viên được cấp để quản lý lượt chụp của cơ sở.</p>

        <form onSubmit={onSubmit} className="panel mt-5 space-y-4 p-5">
          <label className="block">
            <div className="mb-1 text-sm text-gold/80">Số điện thoại</div>
            <input
              className="field"
              inputMode="numeric"
              placeholder="0900000001"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          <label className="block">
            <div className="mb-1 text-sm text-gold/80">Mật khẩu</div>
            <input
              className="field"
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {err && <div className="text-sm text-red-300">{err}</div>}
          <button className="btn btn-primary w-full" type="submit">
            Đăng nhập
          </button>
        </form>

        <div className="mt-5 panel p-4 text-xs text-gold/70">
          <div className="mb-2 font-semibold text-gold">Tài khoản demo</div>
          <ul className="space-y-1">
            {STAFF.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2">
                <span>{s.name} — {s.siteId}</span>
                <button
                  type="button"
                  className="rounded-full border border-gold/30 px-2 py-0.5 hover:border-gold hover:text-gold"
                  onClick={() => {
                    setPhone(s.phone);
                    setPassword(s.password);
                  }}
                >
                  {s.phone} / {s.password}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
