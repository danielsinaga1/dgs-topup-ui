import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Activity, Bell, Boxes, ChartNoAxesCombined, ChevronRight, CreditCard, FileChartColumn,
  Gamepad2, Gem, Images, KeyRound, LayoutDashboard, LogOut, Menu, PanelLeft, Settings2,
  ShieldCheck, ShoppingBag, Store, TicketPercent, Users, X } from 'lucide-react';
import { useLogin } from '../store/loginContext';
import s from './MainLayout.module.scss';

const groups = [
  ['Utama', [
    ['', 'Dashboard', LayoutDashboard], ['orders', 'Pesanan', ShoppingBag],
    ['customers', 'Pelanggan', Users], ['analytics', 'Analitik', Activity],
  ]],
  ['Kelola toko', [
    ['products', 'Produk', Gamepad2], ['products/nominal-options', 'Nominal', Gem],
    ['inventory', 'Stok', Boxes], ['discount', 'Diskon', TicketPercent],
    ['banners', 'Banner', Images], ['payment-methods', 'Pembayaran', CreditCard],
    ['reports', 'Laporan', FileChartColumn],
  ]],
  ['Sistem', [
    ['notifications', 'Notifikasi', Bell], ['rbac/roles', 'Peran', ShieldCheck],
    ['rbac/permissions', 'Hak akses', KeyRound], ['settings', 'Pengaturan', Settings2],
  ]],
] as const;

export default function MainLayout() {
  const { user, logout } = useLogin();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [error, setError] = useState('');
  const title = groups.flatMap(([,items]) => items.map(([path, label]) => ({path, label})))
    .reverse().find(({path}) => pathname === '/admin/' + path || pathname.startsWith('/admin/' + path + '/'))?.label
    ?? (pathname === '/admin/profile' ? 'Profil' : 'Dashboard');

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0,0);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return <div className={s.shell} data-open={open} data-compact={compact}>
    {open && <button className={s.shade} aria-label="Tutup navigasi" onClick={() => setOpen(false)}/>}
    <aside className={s.sidebar} id="admin-menu">
      <div className={s.logo}>
        <Link to="/admin" aria-label="DGS Store"><span className="dgs-emblem" aria-hidden="true"/><span>DGS <b>Store</b></span></Link>
        <button aria-label="Tutup menu" onClick={() => setOpen(false)}><X size={20}/></button>
      </div>
      <nav aria-label="Navigasi admin">{groups.map(([section, items]) => <div key={section}>
        <h2>{section}</h2>
        {items.map(([path,label,Icon]) => <NavLink key={path} to={path ? '/admin/' + path : '/admin'}
          title={label} aria-label={label} onClick={() => setOpen(false)} end={!path || path === 'products'}>
          <Icon size={19}/><span>{label}</span>
        </NavLink>)}
      </div>)}</nav>
      <button className={s.exit} title="Keluar" aria-label="Keluar" onClick={() => logout().catch(() => setError('Gagal keluar. Periksa koneksi dan coba lagi.'))}>
        <LogOut size={18}/><span>Keluar</span>
      </button>
      {error && <span role="alert">{error}</span>}
    </aside>
    <div className={s.main}>
      <header className={s.top}>
        <button className={s.mobile} aria-label="Buka menu" aria-controls="admin-menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={22}/></button>
        <button className={s.desktop} aria-label={compact ? 'Perluas menu' : 'Ringkas menu'} onClick={() => setCompact(!compact)}><PanelLeft size={20}/></button>
        <span className={s.crumb}><ChartNoAxesCombined size={17}/> Admin <ChevronRight size={14}/></span>
        <strong>{title}</strong>
        <Link className={s.store} to="/" aria-label="Lihat toko"><Store size={17}/><span>Lihat toko</span></Link>
        <Link className={s.account} to="/admin/profile" aria-label="Profil">
          <span>{user?.username.slice(0,2).toUpperCase()}</span><div>{user?.username}<small>Administrator</small></div>
        </Link>
      </header>
      <main className={s.content}><Outlet /></main>
    </div>
  </div>;
}
