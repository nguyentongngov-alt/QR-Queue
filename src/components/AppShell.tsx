import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

interface Props {
  children: ReactNode;
  right?: ReactNode;
  back?: { to: string; label?: string };
  narrow?: boolean;
}

export default function AppShell({ children, right, back, narrow = true }: Props) {
  return (
    <div className="app-bg">
      <header className="relative z-10 border-b border-gold/10 bg-ink-deep/50 backdrop-blur-sm">
        <div className={`mx-auto flex items-center justify-between gap-4 px-4 py-3 ${narrow ? 'max-w-3xl' : 'max-w-7xl'}`}>
          <div className="flex items-center gap-3">
            {back && (
              <Link
                to={back.to}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/30 text-gold hover:border-gold hover:bg-gold/10"
                aria-label="Quay lại"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
              </Link>
            )}
            <Link to="/" className="no-underline">
              <Logo />
            </Link>
          </div>
          <div className="flex items-center gap-3">{right}</div>
        </div>
      </header>
      <main className={`relative z-10 mx-auto w-full px-4 py-6 ${narrow ? 'max-w-3xl' : 'max-w-7xl'}`}>{children}</main>
      <footer className="relative z-10 mt-10 border-t border-gold/10 py-6 text-center text-xs text-gold/40">
        © {new Date().getFullYear()} Linh Linh Photobooth · QR Queue System
      </footer>
    </div>
  );
}
