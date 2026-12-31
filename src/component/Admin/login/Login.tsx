import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
import { useLogin } from '../../../store/loginContext';
import s from './Login.module.scss';

export default function LoginBox() {
  const { login, checking, setupAvailable, unavailable } = useLogin();
  const [show, setShow] = useState(false);
  const [setup, setSetup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await login(String(fields.get('username')).trim(), String(fields.get('password')),
        fields.has('remember'), setup ? String(fields.get('key')).trim() : undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return <main className={s.page}>
    <section className={s.art}>
      <Link className={s.brand} to="/"><span className="dgs-emblem" aria-hidden="true"/><span>DGS <b>Store</b></span></Link>
      <div className={s.caption}>
        <span>Portal admin</span>
        <h2>Kelola toko.<br/><em>Pantau transaksi.</em></h2>
      </div>
    </section>
    <section className={s.panel}>
      <Link className={s.back} to="/"><ArrowLeft size={17}/> Kembali ke toko</Link>
      <form className={s.form} onSubmit={submit}>
        <div className={s.kicker}><ShieldCheck size={17}/> Akses administrator</div>
        <h1>{setup ? 'Buat admin pertama' : 'Selamat datang'}</h1>
        <p>{setup ? 'Gunakan kode aktivasi DGS Store untuk membuat akun.' : 'Masuk untuk mengelola DGS Store.'}</p>
        {setup && <><label htmlFor="key">Kode aktivasi</label>
          <div className={s.field}><KeyRound size={19}/><input id="key" name="key" type="password" autoComplete="off" required placeholder="Masukkan kode aktivasi"/></div></>}
        <label htmlFor="username">Nama pengguna</label>
        <div className={s.field}><UserRound size={19}/>
          <input id="username" name="username" autoComplete="username" required placeholder="Masukkan nama pengguna" autoCapitalize="none" spellCheck={false}/>
        </div>
        <label htmlFor="password">Kata sandi</label>
        <div className={s.field}><LockKeyhole size={19}/>
          <input id="password" name="password" required type={show ? 'text' : 'password'}
            minLength={setup ? 12 : 1} autoComplete={setup ? 'new-password' : 'current-password'}
            placeholder={setup ? 'Minimal 12 karakter' : 'Masukkan kata sandi'}/>
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
            {show ? <EyeOff size={19}/> : <Eye size={19}/>}
          </button>
        </div>
        <label className={s.remember}><input type="checkbox" name="remember"/> Ingat saya selama 7 hari</label>
        {unavailable && !error && <div role="alert">Koneksi ke layanan terputus. <button type="button" onClick={() => location.reload()}>Coba lagi</button></div>}
        {error && <div role="alert">{error}</div>}
        <button className={s.submit} disabled={busy || checking}>
          {checking ? 'Memeriksa sesi…' : busy ? 'Memproses…' : setup ? 'Buat akun dan masuk' : 'Masuk ke dashboard'} <ArrowRight size={19}/>
        </button>
        {setupAvailable && <button type="button" className={s.setup} disabled={busy} onClick={() => {setSetup(!setup); setShow(false); setError('');}}>
          {setup ? 'Kembali ke login' : 'Buat admin pertama'}
        </button>}
      </form>
    </section>
  </main>;
}
