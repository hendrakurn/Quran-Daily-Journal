"use client";

import { useMemo, useState } from "react";

type NavId = "home" | "community" | "journal" | "collections";

type FeedPost = {
  name: string;
  handle: string;
  time: string;
  text: string;
  likes: number;
};

type Collection = {
  title: string;
  count: number;
  description: string;
};

const prompts = [
  "Ayat mana yang paling terasa relevan dengan kondisi kamu hari ini?",
  "Kalimat apa yang ingin kamu bawa ke aktivitas setelah membaca ayat ini?",
  "Apa bentuk syukur kecil yang bisa kamu lakukan hari ini?",
  "Bagian tafsir mana yang membuat kamu ingin berhenti sejenak dan berpikir?",
  "Kalau ayat ini jadi doa, doa apa yang ingin kamu panjatkan?",
];

const streakDays = [
  { label: "Sen", state: "done" },
  { label: "Sel", state: "done" },
  { label: "Rab", state: "done" },
  { label: "Kam", state: "today" },
  { label: "Jum", state: "upcoming" },
  { label: "Sab", state: "upcoming" },
  { label: "Min", state: "upcoming" },
] as const;

const feedPosts: FeedPost[] = [
  {
    name: "Nabila",
    handle: "@nbljournal",
    time: "12 menit lalu",
    text: "Hari ini aku diingatkan kalau rahmat Allah itu dekat. Aku mau mulai dengan syukur yang lebih konkret, bukan cuma ucapan.",
    likes: 32,
  },
  {
    name: "Rafif",
    handle: "@rafreflects",
    time: "34 menit lalu",
    text: "Tafsirnya bikin aku sadar bahwa tenang bukan berarti tanpa masalah, tapi punya tempat kembali saat hati penuh.",
    likes: 19,
  },
];

const collections: Collection[] = [
  {
    title: "Favoritku",
    count: 18,
    description: "Ayat yang paling sering kamu revisit saat butuh jeda.",
  },
  {
    title: "Penyemangat",
    count: 9,
    description: "Kumpulan refleksi untuk hari ketika energi lagi turun.",
  },
  {
    title: "Doa Harian",
    count: 13,
    description: "Ayat yang kamu simpan untuk jadi ritme doa sehari-hari.",
  },
];

const journalEntries = [
  {
    date: "2 Mei 2026",
    verse: "Ar-Ra'd 13:28",
    text: "Aku ingin lebih sadar bahwa ketenangan itu dibangun dari rutinitas kecil yang dijaga, bukan menunggu mood datang.",
  },
  {
    date: "1 Mei 2026",
    verse: "At-Talaq 65:3",
    text: "Bagian tawakkal hari ini menampar ekspektasi aku yang sering ingin semua hasil cepat terlihat.",
  },
];

function NavButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-medium transition ${
        active
          ? "bg-[var(--primary)] text-white shadow-lg shadow-emerald-950/15"
          : "text-[var(--muted)]"
      }`}
    >
      <span className="text-base">{icon}</span>
      <span>{label}</span>
    </button>
  );
}

function SectionCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow)] backdrop-blur ${className}`}
    >
      {children}
    </section>
  );
}

export default function Home() {
  const [activeNav, setActiveNav] = useState<NavId>("home");
  const [isTafsirOpen, setIsTafsirOpen] = useState(false);
  const [isCommunity, setIsCommunity] = useState(false);

  const prompt = useMemo(() => prompts[2], []);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-32 pt-4 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative overflow-hidden rounded-[36px] border border-white/40 bg-[linear-gradient(145deg,#0f6e56_0%,#1d9e75_42%,#d8f4eb_120%)] px-5 py-6 text-white shadow-[var(--shadow)] sm:px-8 sm:py-8">
          <div className="absolute inset-x-0 top-0 h-32 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.28),transparent_60%)]" />
          <div className="relative flex flex-col gap-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white/72">
                  Quran Daily Journal
                </p>
                <h1 className="mt-2 max-w-xl text-3xl font-semibold leading-tight sm:text-5xl">
                  Satu ayat per hari, satu ruang refleksi yang terasa personal.
                </h1>
              </div>
              <div className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium backdrop-blur">
                Demo mode aktif
              </div>
            </div>

            <p className="max-w-2xl text-sm leading-7 text-white/84 sm:text-base">
              Tampilan ini merangkum pengalaman harian: baca ayat, pahami
              tafsir singkat, dengarkan murottal, tulis refleksi, jaga streak,
              lalu bagikan jika memang ingin.
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[24px] border border-white/18 bg-white/12 p-4 backdrop-blur">
                <p className="text-xs text-white/70">Tema Hari Ini</p>
                <p className="mt-2 text-xl font-semibold">Ketenangan</p>
                <p className="mt-1 text-sm text-white/78">Ar-Ra&apos;d • Kamis</p>
              </div>
              <div className="rounded-[24px] border border-white/18 bg-white/12 p-4 backdrop-blur">
                <p className="text-xs text-white/70">Streak Aktif</p>
                <p className="mt-2 text-xl font-semibold">6 hari 🔥</p>
                <p className="mt-1 text-sm text-white/78">
                  1 hari lagi menuju milestone 7
                </p>
              </div>
              <div className="rounded-[24px] border border-white/18 bg-white/12 p-4 backdrop-blur">
                <p className="text-xs text-white/70">Ritme Pekan Ini</p>
                <p className="mt-2 text-xl font-semibold">5/7 selesai</p>
                <p className="mt-1 text-sm text-white/78">
                  Konsistensi naik 14% dari pekan lalu
                </p>
              </div>
            </div>
          </div>
        </section>

        <SectionCard className="overflow-hidden bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,255,255,0.82))] dark:bg-[linear-gradient(180deg,rgba(22,49,44,0.96),rgba(22,49,44,0.82))]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[var(--muted)]">
                Daily Verse
              </p>
              <h2 className="mt-1 text-2xl font-semibold">Ar-Ra&apos;d 13:28</h2>
            </div>
            <button
              type="button"
              className="min-h-11 rounded-full border border-[var(--border)] bg-[var(--card-strong)] px-4 text-sm font-medium"
            >
              Simpan ayat
            </button>
          </div>

          <div className="mt-5 rounded-[28px] bg-[var(--primary-light)] p-5">
            <p
              dir="rtl"
              lang="ar"
              className="font-[family-name:var(--font-arabic)] text-[28px] leading-[2.05] text-[var(--primary-dark)]"
            >
              الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا
              بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ
            </p>
            <p className="mt-4 text-sm leading-7 text-[var(--foreground)]/88 sm:text-[15px]">
              “(Yaitu) orang-orang yang beriman dan hati mereka menjadi tenteram
              dengan mengingat Allah. Ingatlah, hanya dengan mengingat Allah
              hati menjadi tenteram.”
            </p>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[22px] border border-[var(--border)] bg-[var(--card-strong)] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                Tafsir
              </p>
              <p className="mt-2 text-sm leading-6">
                Ringkas, kontekstual, dan dibuka hanya saat dibutuhkan.
              </p>
            </div>
            <div className="rounded-[22px] border border-[var(--border)] bg-[var(--card-strong)] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                Audio
              </p>
              <p className="mt-2 text-sm leading-6">
                Murottal on-demand dengan preferensi qari tersimpan.
              </p>
            </div>
            <div className="rounded-[22px] border border-[var(--border)] bg-[var(--card-strong)] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                Prompt
              </p>
              <p className="mt-2 text-sm leading-6">
                Pertanyaan refleksi berganti setiap hari agar tidak repetitif.
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
        <div className="space-y-6">
          <SectionCard>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[var(--muted)]">
                  Tafsir Kemenag
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  Buka tafsir saat ingin menyelam lebih dalam
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTafsirOpen((value) => !value)}
                className="min-h-11 rounded-full bg-[var(--primary)] px-4 text-sm font-medium text-white"
              >
                {isTafsirOpen ? "Tutup" : "Buka"} tafsir
              </button>
            </div>
            <div
              className={`grid transition-all duration-300 ${
                isTafsirOpen ? "grid-rows-[1fr] pt-4" : "grid-rows-[0fr] pt-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="rounded-[22px] border border-[var(--border)] bg-[var(--card-strong)] p-4 text-sm leading-7 text-[var(--foreground)]/86">
                  Ayat ini menegaskan bahwa ketenangan batin bukan datang dari
                  situasi yang selalu mudah, tetapi dari hati yang terus kembali
                  kepada Allah. Zikir menghadirkan orientasi, menata resah, dan
                  membuat jiwa tidak mudah goyah oleh tekanan sehari-hari.
                </p>
              </div>
            </div>
          </SectionCard>

          <SectionCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--muted)]">
                  Audio Player
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  Mishary Rashid · Recitation 07
                </h3>
              </div>
              <button
                type="button"
                aria-label="Play or pause recitation"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full bg-[var(--primary)] text-xl text-white"
              >
                ▶
              </button>
            </div>

            <div className="mt-5">
              <div className="h-2 rounded-full bg-black/8 dark:bg-white/10">
                <div className="h-2 w-2/5 rounded-full bg-[var(--accent)]" />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-[var(--muted)]">
                <span>01:24</span>
                <span>03:51</span>
              </div>
            </div>
          </SectionCard>

          <SectionCard>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[var(--muted)]">
                  Reflection Prompt
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  Tulis yang jujur, pendek, dan relevan dengan harimu
                </h3>
              </div>
              <span className="rounded-full bg-[var(--primary-light)] px-3 py-2 text-xs font-semibold text-[var(--primary-dark)]">
                126 / 500
              </span>
            </div>

            <div className="mt-4 rounded-[22px] border border-dashed border-[var(--border)] bg-[var(--card-strong)] p-4">
              <p className="text-sm font-medium text-[var(--primary-dark)]">
                {prompt}
              </p>
              <textarea
                aria-label="Tuliskan refleksi pribadimu tentang ayat hari ini"
                className="mt-4 min-h-36 w-full resize-none bg-transparent text-base leading-7 outline-none placeholder:text-[var(--muted)]"
                placeholder="Aku merasa ayat ini menenangkan karena..."
                defaultValue="Ayat ini bikin aku sadar kalau mencari tenang itu bukan selalu dengan menghindari masalah, tapi dengan kembali ingat siapa yang pegang semuanya."
              />
            </div>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 rounded-full border border-[var(--border)] bg-[var(--card-strong)] p-1">
                <button
                  type="button"
                  onClick={() => setIsCommunity(false)}
                  className={`min-h-11 rounded-full px-4 text-sm font-medium transition ${
                    !isCommunity
                      ? "bg-[var(--foreground)] text-white"
                      : "text-[var(--muted)]"
                  }`}
                >
                  Privat
                </button>
                <button
                  type="button"
                  onClick={() => setIsCommunity(true)}
                  className={`min-h-11 rounded-full px-4 text-sm font-medium transition ${
                    isCommunity
                      ? "bg-[var(--primary)] text-white"
                      : "text-[var(--muted)]"
                  }`}
                >
                  Komunitas
                </button>
              </div>
              <button
                type="button"
                className="min-h-11 rounded-full bg-[var(--primary)] px-5 text-sm font-semibold text-white"
              >
                Simpan refleksi
              </button>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[var(--muted)]">
                  Weekly Streak
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  Konsisten dengan ritme yang terasa ringan
                </h3>
              </div>
              <div className="rounded-full bg-[var(--primary-light)] px-3 py-2 text-sm font-semibold text-[var(--primary-dark)]">
                🔥 6 hari
              </div>
            </div>

            <div className="mt-5 grid grid-cols-7 gap-2">
              {streakDays.map((day) => (
                <div
                  key={day.label}
                  className={`flex min-h-16 flex-col items-center justify-center rounded-[20px] border text-sm font-semibold ${
                    day.state === "done"
                      ? "border-transparent bg-[var(--primary)] text-white"
                      : day.state === "today"
                        ? "border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary-dark)]"
                        : "border-[var(--border)] bg-[var(--card-strong)] text-[var(--muted)]"
                  }`}
                >
                  <span>{day.label}</span>
                  <span className="mt-1 text-xs">
                    {day.state === "done"
                      ? "✓"
                      : day.state === "today"
                        ? "Hari ini"
                        : "•"}
                  </span>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--muted)]">
                  Community Feed
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  Refleksi publik untuk ayat yang sama
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveNav("community")}
                className="min-h-11 rounded-full border border-[var(--border)] bg-[var(--card-strong)] px-4 text-sm font-medium"
              >
                Lihat semua
              </button>
            </div>
            <div className="mt-5 space-y-4">
              {feedPosts.map((post) => (
                <article
                  key={post.handle}
                  className="rounded-[22px] border border-[var(--border)] bg-[var(--card-strong)] p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--primary-light)] font-semibold text-[var(--primary-dark)]">
                        {post.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold">{post.name}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {post.handle} · {post.time}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="min-h-11 rounded-full px-3 text-sm text-[var(--muted)]"
                    >
                      ♡ {post.likes}
                    </button>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-[var(--foreground)]/88">
                    {post.text}
                  </p>
                </article>
              ))}
            </div>
          </SectionCard>

          <SectionCard>
            <div className="grid gap-6 xl:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-[var(--muted)]">
                  Koleksi
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  Tempat menyimpan ayat berdasarkan makna
                </h3>
                <div className="mt-4 space-y-3">
                  {collections.map((collection) => (
                    <div
                      key={collection.title}
                      className="rounded-[22px] border border-[var(--border)] bg-[var(--card-strong)] p-4"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-semibold">{collection.title}</p>
                        <span className="rounded-full bg-[var(--primary-light)] px-3 py-1 text-xs font-semibold text-[var(--primary-dark)]">
                          {collection.count} ayat
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                        {collection.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-[var(--muted)]">
                  Jurnal Terakhir
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  Arsip refleksi pribadi yang mudah ditinjau ulang
                </h3>
                <div className="mt-4 space-y-3">
                  {journalEntries.map((entry) => (
                    <article
                      key={entry.date}
                      className="rounded-[22px] border border-[var(--border)] bg-[var(--card-strong)] p-4"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-semibold">{entry.verse}</p>
                        <span className="text-xs text-[var(--muted)]">
                          {entry.date}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-7 text-[var(--foreground)]/88">
                        {entry.text}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-6xl px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-xl items-center gap-2 rounded-[28px] border border-white/40 bg-[var(--card)] p-2 shadow-[var(--shadow)] backdrop-blur">
          <NavButton
            active={activeNav === "home"}
            icon="⌂"
            label="Home"
            onClick={() => setActiveNav("home")}
          />
          <NavButton
            active={activeNav === "community"}
            icon="♡"
            label="Komunitas"
            onClick={() => setActiveNav("community")}
          />
          <NavButton
            active={activeNav === "journal"}
            icon="✎"
            label="Jurnal"
            onClick={() => setActiveNav("journal")}
          />
          <NavButton
            active={activeNav === "collections"}
            icon="☰"
            label="Koleksi"
            onClick={() => setActiveNav("collections")}
          />
        </div>
      </nav>
    </main>
  );
}
