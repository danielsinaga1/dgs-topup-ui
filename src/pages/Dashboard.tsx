import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { CategoryScale, Chart, Filler, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { ArrowUpRight, CalendarDays, Gamepad2, Gem, Inbox, ReceiptText, RefreshCw, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardData, Days, dashboardService } from '../api/dashboardService';
import s from './Dashboard.module.scss';

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);
const number = (n: number) => n.toLocaleString('id-ID');
const rupiah = (n: number) => 'Rp' + number(n);
const compact = new Intl.NumberFormat('id-ID', {notation: 'compact'});
const dateLabel = (date: string) => new Date(date + 'T00:00:00').toLocaleDateString('id-ID', {day:'numeric',month:'short'});

function PaymentChart({ payments }: Pick<DashboardData,'payments'>) {
  const values = payments.map(p => p.amount);
  return <div className={s.chart}>
    <Line aria-label="Nilai pembayaran per hari" data={{
      labels: payments.map(p => dateLabel(p.date)),
      datasets: [{data:values,borderColor:'#0da69f',borderWidth:3,tension:.34,fill:true,
        pointRadius:values.length === 7 ? 4 : 1,pointBackgroundColor:'#ffffff',pointHoverRadius:5,
        backgroundColor:({ chart }) => {
          const fill = chart.ctx.createLinearGradient(0,0,0,chart.height);
          fill.addColorStop(0,'#19bfaf4f');
          fill.addColorStop(1,'#19bfaf02');
          return fill;
        }}],
    }} options={{
      responsive:true,maintainAspectRatio:false,animation:false,
      interaction:{mode:'index',intersect:false},
      scales: {
        x:{grid:{display:false},border:{display:false},ticks:{maxRotation:0,maxTicksLimit:7,color:'#718096',font:{size:11}}},
        y:{beginAtZero:true,border:{display:false},grid:{color:'#edf1f7'},
          ticks:{maxTicksLimit:5,color:'#718096',font:{size:11},callback:v => compact.format(Number(v))}},
      },
      plugins:{legend:{display:false},tooltip:{displayColors:false,callbacks:{label:c => rupiah(Number(c.raw))}}},
    }}/>
    <details><summary>Rincian pembayaran harian</summary>
      {payments.map(p => <div key={p.date}>{dateLabel(p.date)} <b>{rupiah(p.amount)}</b></div>)}
    </details>
  </div>;
}

function StatusChart({ data }: {data: DashboardData}) {
  const {orders, success, pending, failed} = data;
  const other = orders - success - pending - failed;
  const rows: [string,number,string][] = [['Berhasil',success,'#0da69f'],['Menunggu',pending,'#f3b648'],['Gagal',failed,'#ec7083']];
  if (other) rows.push(['Lainnya',other,'#8293b0']);
  let total = 0;
  const gradient = orders ? rows.map(([,count,color]) => {
    const from = total;
    total += count / orders * 100;
    return color + ' ' + from + '% ' + total + '%';
  }).join(',') : '';
  return <section className={s.card}>
    <h2>Status pesanan</h2><p>Semua waktu</p>
    <div className={s.donut} style={{background: orders ? 'conic-gradient(' + gradient + ')' : '#e8edf5'}}>
      <div><strong>{orders ? Math.round(success/orders*100)+'%' : '—'}</strong>Berhasil</div>
    </div>
    {rows.map(([label,count,color]) => <div className={s.key} key={label}><i style={{background:color}}/>{label}<b>{number(count)}</b></div>)}
  </section>;
}

export default function Dashboard() {
  const [days, setDays] = useState<Days>(7);
  const [data,setData] = useState<DashboardData>();
  const [refresh,setRefresh] = useState(0);
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    dashboardService.summary(days).then(result => {
      if (active) setData(result);
    }).catch(err => {
      if (active) setError(err.message || 'Gagal memuat data.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [days, refresh]);

  const paid = data?.payments.reduce((sum,p) => sum+p.amount,0) ?? 0;
  const period = data?.payments.length ?? days;
  return <div className={s.dashboard} aria-busy={loading}>
    <div className={s.heading}>
      <div><h1>Ringkasan toko</h1><p>{new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div>
      <button onClick={() => setRefresh(v => v+1)} disabled={loading} aria-label="Perbarui data"><RefreshCw size={16}/><span>Perbarui</span></button>
    </div>
    {error && <div role="alert">{error} {data && 'Data terakhir masih ditampilkan.'} <button onClick={() => setRefresh(v => v+1)}>Coba lagi</button></div>}
    {loading && !data && <div className={s.card} role="status">Memuat ringkasan…</div>}
    {data && <>
      <div className={s.stats}>
        <div><i><Wallet/></i><span>Pembayaran</span><strong>{rupiah(paid)}</strong><small>{period} hari terakhir</small></div>
        <div><i><ReceiptText/></i><span>Total pesanan</span><strong>{number(data.orders)}</strong><small>Semua waktu</small></div>
        <Link to="/admin/products"><i><Gamepad2/></i><span>Produk</span><strong>{number(data.products)}</strong><small>Kelola produk <ArrowUpRight size={14}/></small></Link>
        <Link to="/admin/products/nominal-options"><i><Gem/></i><span>Nominal</span><strong>{number(data.nominals)}</strong><small>Kelola nominal <ArrowUpRight size={14}/></small></Link>
      </div>
      <div className={s.charts}>
        <section className={s.card}>
          <div className={s.row}>
            <div><h2>Tren pembayaran</h2><p>Faktur dibayar dalam rupiah</p></div>
            <label><CalendarDays size={16}/><select aria-label="Periode pembayaran" value={days} onChange={e => setDays(Number(e.target.value) as Days)}>
              <option value="7">7 hari</option><option value="30">30 hari</option>
            </select></label>
          </div>
          {data.payments.some(p => p.amount > 0) ? <PaymentChart payments={data.payments}/> :
            <div className={s.empty}><Wallet/><b>Belum ada pembayaran</b><span>Belum ada faktur dibayar dalam {period} hari terakhir.</span></div>}
        </section>
        <StatusChart data={data}/>
      </div>
      <section className={s.card}>
        <h2>Transaksi terbaru</h2>
        {!data.recent.length ? <div className={s.empty}><Inbox/><b>Belum ada transaksi</b><span>Pesanan pertama akan muncul di sini.</span></div> :
        <div className={s.table}><table>
          <thead><tr><th>Referensi</th><th>Produk</th><th>Nilai</th><th>Status</th></tr></thead>
          <tbody>{data.recent.map(row => <tr key={row.id}>
            <td>{row.refId || '#' + row.id}</td><td>{row.product || '—'}</td><td>{rupiah(row.amount)}</td>
            <td><span data-state={row.status.toLowerCase()}>{row.status || 'Lainnya'}</span></td>
          </tr>)}</tbody>
        </table></div>}
      </section>
    </>}
  </div>;
}
