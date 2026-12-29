"use client";

import { useState } from "react";

type Section = "Dashboard" | "AI Content Studio" | "Kalender Konten" | "Auto Publisher" | "Media Library" | "Analytics" | "Manajemen Pengguna" | "Pengaturan";
const groups: { title: string; items: { icon: string; label: Section }[] }[] = [
  { title: "WORKSPACE", items: [
    { icon: "▦", label: "Dashboard" }, { icon: "✦", label: "AI Content Studio" },
    { icon: "▤", label: "Kalender Konten" }, { icon: "➤", label: "Auto Publisher" },
    { icon: "▧", label: "Media Library" }, { icon: "▥", label: "Analytics" },
  ] },
  { title: "PENGELOLAAN", items: [
    { icon: "♙", label: "Manajemen Pengguna" }, { icon: "⚙", label: "Pengaturan" },
  ] },
];
const platforms = ["Instagram", "Facebook", "TikTok", "YouTube"];
const descriptions: Record<Section, string> = {
  Dashboard: "Ringkasan aktivitas pusat kendali Humas.",
  "AI Content Studio": "Siapkan caption, naskah berita, dan materi publikasi.",
  "Kalender Konten": "Atur rencana dan jadwal publikasi konten.",
  "Auto Publisher": "Kelola antrean publikasi dan status kanal media sosial.",
  "Media Library": "Kelola foto, video, dan aset dokumentasi.",
  Analytics: "Pantau performa konten setelah kanal resmi terhubung.",
  "Manajemen Pengguna": "Kelola akses Admin, Operator, dan Pimpinan.",
  Pengaturan: "Atur profil workspace dan konfigurasi aplikasi.",
};

export default function Home() {
  const [active, setActive] = useState<Section>("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [platform, setPlatform] = useState("Instagram");
  const [draft, setDraft] = useState("");
  const [drafts, setDrafts] = useState<string[]>([]);
  const selectPage = (label: Section) => { setActive(label); setMobileOpen(false); };

  return <main className="shell">
    <aside className={`sidebar ${mobileOpen ? "sidebarOpen" : ""}`}>
      <div className="brand"><div className="brandMark">N</div><div><strong>NGASEMAN</strong><small>AI MEDIA CENTER</small></div></div>
      {groups.map(group => <div className="navGroup" key={group.title}>
        <div className="navLabel">{group.title}</div>
        {group.items.map(item => <button type="button" key={item.label} className={`navItem ${active === item.label ? "active" : ""}`} aria-current={active === item.label ? "page" : undefined} onClick={() => selectPage(item.label)}><span>{item.icon}</span>{item.label}</button>)}
      </div>)}
      <div className="sidebarFoot">Lapas Kelas IIA Ngaseman<br/>Maximum Security · Nusakambangan</div>
    </aside>
    {mobileOpen && <button className="mobileBackdrop" aria-label="Tutup menu" onClick={() => setMobileOpen(false)} />}
    <section className="content">
      <header className="topbar"><div className="topbarTitle"><button type="button" className="menuToggle" aria-label="Buka menu" onClick={() => setMobileOpen(v => !v)}>☰</button><div><span className="eyebrow">PUSAT KENDALI HUMAS</span><h1>{active}</h1></div></div><div className="userChip"><span className="avatar">H</span><div><b>Admin Humas</b><small>Workspace</small></div></div></header>
      {active === "Dashboard" ? <>
        <section className="welcome"><div><span className="eyebrow light">NGASEMAN AI MEDIA CENTER</span><h2>Selamat datang di Media Center</h2><p>Kelola konten dan publikasi empat platform dari satu tempat.</p></div><div className="welcomeOrb">✦</div></section>
        <div className="sectionHead"><div><h3>Ringkasan aktivitas</h3><p>Statistik akan tampil setelah integrasi database dan kanal sosial diaktifkan.</p></div><span className="status"><i/> Fondasi aplikasi</span></div>
        <div className="stats">{[["◷","Konten terjadwal","—","Menunggu integrasi database"],["✓","Berhasil dipublikasikan","—","Menunggu integrasi kanal"],["⇧","Dalam antrean","—","Antrean publikasi"],["!","Publikasi gagal","—","Perlu pemeriksaan operator"]].map(([icon,label,value,detail]) => <article className="stat" key={label}><div className="statIcon">{icon}</div><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>)}</div>
        <div className="lowerGrid"><article className="panel"><div className="panelHead"><div><h3>Kanal media sosial</h3><p>Status koneksi akun resmi</p></div><span className="mutedTag">Belum dihubungkan</span></div>{platforms.map((name,i) => <div className="channel" key={name}><div className={`channelIcon c${i}`}>{["◎","f","♪","▶"][i]}</div><div className="channelName"><b>{name}</b><small>Menunggu koneksi OAuth</small></div><span className="disconnected">Belum terhubung</span></div>)}</article>
        <article className="panel"><div className="panelHead"><div><h3>Langkah berikutnya</h3><p>Checklist implementasi</p></div></div>{[["✓","Fondasi dashboard","Struktur halaman awal tersedia",true],["2","Aktifkan autentikasi & role","Admin, Operator, dan Pimpinan",false],["3","Hubungkan penyimpanan media","Foto dan video di Supabase Storage",false],["4","Integrasi kanal sosial","OAuth dan izin API resmi",false]].map(([n,title,detail,done]) => <div className="task" key={String(title)}><span className={`check ${done ? "" : "pending"}`}>{n}</span><div><b>{title}</b><small>{detail}</small></div></div>)}</article></div>
        <footer>NGASEMAN AI MEDIA CENTER <span>·</span> Foundation v1.1</footer>
      </> : active === "AI Content Studio" ? <section className="panel studioPanel"><div className="panelHead"><div><h3>Draft konten</h3><p>Tulis bahan konten dan simpan sebagai draft sementara.</p></div><span className="mutedTag">{drafts.length} draft sesi ini</span></div><label className="fieldLabel" htmlFor="platform">Platform tujuan</label><select id="platform" className="field" value={platform} onChange={e => setPlatform(e.target.value)}>{platforms.map(p => <option key={p}>{p}</option>)}</select><label className="fieldLabel" htmlFor="draft">Bahan caption / naskah</label><textarea id="draft" className="field textarea" value={draft} onChange={e => setDraft(e.target.value)} placeholder="Tuliskan informasi kegiatan, tanggal, lokasi, dan poin penting..."/><div className="formActions"><button className="primaryButton" type="button" disabled={!draft.trim()} onClick={() => { setDrafts(items => [`${platform}: ${draft.trim()}`, ...items]); setDraft(""); }}>Simpan draft sementara</button><span className="helperText">Draft ini hanya tersimpan sementara di browser, belum masuk Supabase.</span></div>{drafts.length > 0 && <div className="draftList"><h4>Draft tersimpan pada sesi ini</h4>{drafts.map((item,i) => <div className="draftItem" key={`${i}-${item}`}>{item}</div>)}</div>}<div className="notice"><b>AI belum tersambung</b><span>Generator otomatis memerlukan endpoint AI dan kunci API di server.</span></div></section> : <section className="pagePanel"><div className="pagePanelIcon">✦</div><span className="eyebrow">NGASEMAN AI MEDIA CENTER</span><h2>{active}</h2><p>{descriptions[active]}</p><div className="notice"><b>Modul belum diaktifkan</b><span>Navigasi sudah aktif. Fitur pada modul ini masih perlu dihubungkan ke database, autentikasi, penyimpanan, atau API platform terkait.</span></div></section>}
    </section>
  </main>;
}
