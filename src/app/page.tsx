const cards = [
  { label: "Konten terjadwal", value: "—", detail: "Menunggu koneksi database" },
  { label: "Berhasil dipublikasikan", value: "—", detail: "Statistik akan tampil setelah integrasi" },
  { label: "Dalam antrean", value: "—", detail: "Antrean publikasi" },
  { label: "Publikasi gagal", value: "—", detail: "Perlu pemeriksaan operator" },
];
const channels = ["Instagram", "Facebook", "TikTok", "YouTube"];
export default function Home() {
  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brandMark">N</div><div><strong>NGASEMAN</strong><small>AI MEDIA CENTER</small></div></div>
      <div className="navLabel">WORKSPACE</div>
      {[["▦", "Dashboard"], ["✦", "AI Content Studio"], ["▤", "Kalender Konten"], ["➤", "Auto Publisher"], ["▧", "Media Library"], ["▥", "Analytics"]].map(([icon, label], i) => <div className={`navItem ${i===0?"active":""}`} key={label}><span>{icon}</span>{label}</div>)}
      <div className="navLabel bottomLabel">PENGELOLAAN</div>
      <div className="navItem"><span>♙</span>Manajemen Pengguna</div><div className="navItem"><span>⚙</span>Pengaturan</div>
      <div className="sidebarFoot">Lapas Kelas IIA Ngaseman<br/>Maximum Security · Nusakambangan</div>
    </aside>
    <section className="content">
      <header className="topbar"><div><span className="eyebrow">PUSAT KENDALI HUMAS</span><h1>Dashboard</h1></div><div className="userChip"><span className="avatar">H</span><div><b>Admin Humas</b><small>Workspace</small></div></div></header>
      <section className="welcome"><div><span className="eyebrow light">NGASEMAN AI MEDIA CENTER</span><h2>Selamat datang di Media Center</h2><p>Kelola konten dan publikasi empat platform dari satu tempat.</p></div><div className="welcomeOrb">✦</div></section>
      <div className="sectionHead"><div><h3>Ringkasan aktivitas</h3><p>Data akan terisi setelah Supabase dan kanal media sosial dihubungkan.</p></div><span className="status"><i/> Fondasi aplikasi</span></div>
      <div className="stats">{cards.map((c,i)=><article className="stat" key={c.label}><div className="statIcon">{["◷","✓","⇧","!"][i]}</div><span>{c.label}</span><strong>{c.value}</strong><small>{c.detail}</small></article>)}</div>
      <div className="lowerGrid"><article className="panel"><div className="panelHead"><div><h3>Kanal media sosial</h3><p>Status koneksi akun resmi</p></div><span className="mutedTag">Belum dihubungkan</span></div>{channels.map((c,i)=><div className="channel" key={c}><div className={`channelIcon c${i}`}>{["◎","f","♪","▶"][i]}</div><div className="channelName"><b>{c}</b><small>Menunggu koneksi OAuth</small></div><span className="disconnected">Belum terhubung</span></div>)}</article>
      <article className="panel"><div className="panelHead"><div><h3>Langkah berikutnya</h3><p>Checklist implementasi</p></div></div><div className="task"><span className="check">✓</span><div><b>Fondasi dashboard</b><small>Struktur halaman awal disiapkan</small></div></div><div className="task"><span className="check pending">2</span><div><b>Hubungkan Supabase</b><small>Isi konfigurasi project dan jalankan migrasi SQL</small></div></div><div className="task"><span className="check pending">3</span><div><b>Aktifkan autentikasi & role</b><small>Admin, operator, dan pimpinan</small></div></div><div className="task"><span className="check pending">4</span><div><b>Integrasi kanal sosial</b><small>OAuth dan izin API resmi</small></div></div></article></div>
      <footer>NGASEMAN AI MEDIA CENTER <span>·</span> Foundation v1.0</footer>
    </section>
  </main>;
}
