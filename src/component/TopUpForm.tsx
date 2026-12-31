import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, Copy, Gem, Info, ReceiptText, RotateCcw, Wallet, X } from 'lucide-react';
import { paymentMethods } from './data';
import { currency, itemLabel, type Game } from './catalog';
import s from './GameDetail.module.scss';

type Method = {
  id: number;
  name: string;
  img: string;
  fee?: number;
  feeType?: 'fixed' | 'percentage';
};

const groups = paymentMethods.map(group => ({
  id: group.id,
  name: group.id === 'ewallet' ? 'QRIS & E-Wallet' : group.id === 'virtual-account' ? 'Virtual Account' : 'Minimarket',
  methods: group.methods.map((method: Method) => ({
    ...method, key: group.id + '-' + method.id, name: method.name.replace(' VIRTUAL ACCOUNT', ''),
  })),
}));
const methods = groups.flatMap(group => group.methods);

interface Props {
  game: Game;
  onChangeGame?: () => void;
}

export default function TopUpForm({ game, onChangeGame }: Props) {
  const calculating = !!onChangeGame;
  const { state } = useLocation();
  const previous = !calculating && state?.gameId === game.id ? state : null;
  const [nominalId, setNominalId] = useState<string>(previous?.nominalId ?? '');
  const [methodKey, setMethodKey] = useState<string>(previous?.methodKey ?? '');
  const [copyResult, setCopyResult] = useState('');
  const [missingPayment, setMissingPayment] = useState(false);
  const firstGroup = useRef<HTMLDetailsElement>(null);
  const [account, setAccount] = useState({ userId: '', serverId: '', email: '' });
  const dialog = useRef<HTMLDialogElement>(null);
  const item = game.nominalOptions.find(option => option.id === nominalId);
  const method = methods.find(option => option.key === methodKey);
  const price = item?.price ?? 0;
  const baseFee = Math.round(price * 0.05);
  const fee = method?.fee ?? 0;
  const paymentFee = method?.feeType === 'percentage' ? Math.round(price * fee / 100) : fee;
  const total = price + baseFee + paymentFee;
  const product = item ? itemLabel(game.id, item) : 'Belum dipilih';
  const breakdown = [
    ['Game', game.name],
    ['Nominal', product],
    ['Pembayaran', method?.name ?? 'Belum dipilih'],
    ['Harga item', item ? currency(price) : '—'],
    ['Biaya layanan (5%)', item ? currency(baseFee) : '—'],
    ['Biaya pembayaran', item && method ? currency(paymentFee) : '—'],
    ['Total', item ? currency(total) : '—'],
  ];

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(breakdown.map(row => row.join(' • ')).join('\n'));
      setCopyResult('Rincian tersalin');
    } catch {
      setCopyResult('Tidak bisa menyalin. Periksa izin browser.');
    }
  };

  const reset = () => {
    setAccount({ userId: '', serverId: '', email: '' });
    setMethodKey('');
    setNominalId('');
    setMissingPayment(false);
    setCopyResult('');
  };

  return (
    <form onSubmit={event => {
      event.preventDefault();
      if (calculating || !item) return;
      if (!method) {
        setMissingPayment(true);
        if (firstGroup.current) {
          firstGroup.current.open = true;
          firstGroup.current.querySelector('input')?.focus({ preventScroll: true });
          firstGroup.current.scrollIntoView({ block: 'center' });
        }
        return;
      }
      dialog.current?.showModal();
    }} onChange={() => setCopyResult('')} className={s.form}>
      <div className={s.steps}>
        <div className={s.product}>
          <img src={game.imgSrc} alt="" />
          <div>
            {calculating ? <h2>{game.name}</h2> : <h1>Top Up {game.name}</h1>}
            <p>{game.publisher}</p>
          </div>
          {onChangeGame && <button type="button" onClick={onChangeGame}>Ganti game</button>}
        </div>

        {!calculating && (
          <section className={s.panel}>
            <h2><b>1</b> Data akun</h2>
            <div className={s.account}>
              <label>User ID
                <input name="userId" required pattern=".*\S.*" placeholder="Masukkan User ID"
                  value={account.userId} onChange={e => setAccount({ ...account, userId: e.target.value })} />
              </label>
              <label>Server ID
                <input name="serverId" required pattern=".*\S.*" placeholder="Masukkan server"
                  value={account.serverId} onChange={e => setAccount({ ...account, serverId: e.target.value })} />
              </label>
              <label>Email
                <input name="email" type="email" required pattern=".+@.+\..+" autoComplete="email"
                  placeholder="nama@email.com" value={account.email}
                  onChange={e => setAccount({ ...account, email: e.target.value })} />
              </label>
            </div>
            <p className={s.hint}><Info size={16} />{game.id === 2
              ? 'Buka profil game. Server ID (Zone ID) ada di dalam tanda kurung setelah User ID.'
              : 'Periksa kembali ID dan server di profil game kamu.'}</p>
          </section>
        )}

        <section className={s.panel} aria-labelledby="nominal">
          <h2 id="nominal"><b>{calculating ? 1 : 2}</b> Pilih nominal</h2>
          <div className={s.choices}>
            {game.nominalOptions.map(option => (
              <label className={s.option} key={option.id}>
                <input type="radio" name="nominal" required value={option.id} checked={option === item}
                  onChange={() => setNominalId(option.id)} />
                <Gem size={19} />
                <span>{itemLabel(game.id, option)}<small>{currency(option.price)}</small></span>
                {option === item && <Check className={s.check} size={15} strokeWidth={3} />}
              </label>
            ))}
          </div>
        </section>

        <section className={s.panel} aria-labelledby="payment">
          <h2 id="payment"><b>{calculating ? 2 : 3}</b> Pilih pembayaran</h2>
          {missingPayment && <p className={s.error} role="alert">Pilih metode pembayaran untuk melanjutkan.</p>}
          {groups.map(group => (
            <details key={group.id} className={s.group}
              ref={group.id === 'ewallet' ? firstGroup : undefined}
              open={group.id === 'ewallet' || (method && group.methods.includes(method))}>
              <summary>
                {group.name}
                {method && group.methods.includes(method) && <em>{method.name}</em>}
                <ChevronDown size={18} />
              </summary>
              <div className={s.choices}>
                {group.methods.map(option => (
                  <label className={s.option} key={option.key}>
                    <input type="radio" name="payment" value={option.key}
                      checked={method === option} onChange={() => {
                        setMethodKey(option.key);
                        setMissingPayment(false);
                      }} />
                    {option.img ? <img src={option.img} alt="" /> : <Wallet size={21} />}
                    {option.name}
                    {method === option && <Check className={s.check} size={15} strokeWidth={3} />}
                  </label>
                ))}
              </div>
            </details>
          ))}
        </section>
      </div>

      <aside className={s.panel}>
        <h2><ReceiptText size={22} />{calculating ? 'Estimasi biaya' : 'Ringkasan pesanan'}</h2>
        <dl className={s.breakdown} aria-live="polite">
          {breakdown.map(([label, value]) =>
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          )}
        </dl>
        {calculating ? (
          <>
            <Link to={'/game-detail/' + game.id} className={s.primary} state={{ gameId: game.id, nominalId, methodKey }}>
              Top Up Sekarang <ArrowRight size={18} />
            </Link>
            {item && <button type="button" className={s.secondary} onClick={copySummary}>
              <Copy size={16} /><span role="status">{copyResult || 'Salin rincian'}</span>
            </button>}
          </>
        ) : (
          <>
            <button type="submit" className={s.primary}>Tinjau Pesanan <ArrowRight size={18} /></button>
            <p className={s.hint}><Info size={16} />Mode simulasi. Pembayaran belum tersedia.</p>
          </>
        )}
        <button type="button" className={s.secondary} onClick={calculating ? onChangeGame : reset}>
          <RotateCcw size={15} /> Mulai ulang
        </button>
      </aside>

      {!calculating && (
        <dialog ref={dialog} className={s.review} aria-labelledby="preview">
          <h2 id="preview">Tinjau pesanan
            <button type="button" aria-label="Tutup" onClick={() => dialog.current?.close()}><X size={20} /></button>
          </h2>
          <dl className={s.breakdown}>
            <div><dt>Game</dt><dd>{game.name}</dd></div>
            <div><dt>User ID (server)</dt><dd>{account.userId} ({account.serverId})</dd></div>
            <div><dt>Email</dt><dd>{account.email}</dd></div>
            <div><dt>Nominal</dt><dd>{product}</dd></div>
            <div><dt>Pembayaran</dt><dd>{method?.name}</dd></div>
            <div><dt>Total</dt><dd>{currency(total)}</dd></div>
          </dl>
          <p>Ini simulasi. Pesanan belum dikirim dan saldo kamu tidak dipotong.</p>
          <button type="button" className={s.primary} onClick={() => dialog.current?.close()}>Kembali ke formulir</button>
        </dialog>
      )}
    </form>
  );
}
