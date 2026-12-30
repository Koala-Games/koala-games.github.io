import { useState } from 'react';

// TODO: замени на реальную ссылку (GitHub Releases / Яндекс.Диск / Google Drive)
const DOWNLOAD_URL = 'https://github.com/Koala-Games/koalacraft-launcher-releases/releases/download/v1.0.0/KoalaCraft-Launcher-Setup-1.0.0.exe';

const SERVERS = [
  { name: 'Hitech', version: '1.16.5', loader: 'Forge', color: '#22c55e', desc: 'Технологии и автоматизация' },
  { name: 'Techno Magic', version: '1.12.2', loader: 'Forge', color: '#6366f1', desc: 'Магия и технологии' },
  { name: 'Draconic Tech', version: '1.18.2', loader: 'Forge', color: '#f59e0b', desc: 'Драконы и эволюция' },
  { name: 'Pixelmon 1.12.2', version: '1.12.2', loader: 'Forge', color: '#ef4444', desc: 'Покемоны (классика)' },
  { name: 'Pixelmon 1.16.5', version: '1.16.5', loader: 'Forge', color: '#ef4444', desc: 'Покемоны (новая версия)' },
  { name: 'GalaxyCraft', version: '1.20.1', loader: 'Fabric', color: '#6366f1', desc: 'Космос и исследование' },
];

const FEATURES = [
  { icon: '⚡', title: 'Быстрая установка', desc: 'Автоматическая загрузка версий, Forge, Fabric и модов в один клик.' },
  { icon: '🎮', title: 'Готовые сборки', desc: 'Создавай свои сборки или выбирай готовые под серверы.' },
  { icon: '🔐', title: 'Авторизация', desc: 'Вход по нику — прогресс и настройки сохраняются.' },
  { icon: '🧩', title: 'Поддержка модов', desc: 'Forge, Fabric, NeoForge и Vanilla — всё в одном лаунчере.' },
  { icon: '⚙️', title: 'Гибкие настройки', desc: 'Выделяй память, указывай Java, выбирай папку игры.' },
  { icon: '🆓', title: 'Бесплатно', desc: 'Лаунчер и серверы — бесплатно. Донат только по желанию.' },
];

const STEPS = [
  { n: '1', title: 'Скачай лаунчер', desc: 'Скачай KoalaCraft Launcher для Windows и запусти установщик.' },
  { n: '2', title: 'Войди и выбери сборку', desc: 'Выбери Vanilla или готовую сборку под нужный сервер.' },
  { n: '3', title: 'Нажми «Играть»', desc: 'Лаунчер сам скачает файлы и запустит Minecraft.' },
];

const FAQ = [
  { q: 'Нужна ли лицензия Minecraft?', a: 'Нет, лаунчер работает с оффлайн-аккаунтом. Достаточно указать ник.' },
  { q: 'Какая Java нужна?', a: 'Для 1.20.4 и большинства сборок — Java 17. Для старых версий (1.12.2) может понадобиться Java 8.' },
  { q: 'Где хранятся файлы игры?', a: 'В папке, которую ты укажешь в настройках лаунчера. По умолчанию — Documents\\KoalaCraft.' },
  { q: 'Лаунчер действительно бесплатный?', a: 'Да, полностью. Донат — по желанию, идёт на поддержку серверов и разработку.' },
  { q: 'Как добавить свои моды?', a: 'В разделе «Сборки» создай сборку и добавь .jar файлы модов. При запуске они скопируются в mods.' },
];

export default function App() {
  return (
    <div className="min-h-screen bg-bg overflow-x-hidden">
      <Nav />
      <Hero />
      <Features />
      <Servers />
      <HowToStart />
      <Donate />
      <Faq />
      <Footer />
    </div>
  );
}

function KoalaLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="14" cy="22" r="10" fill="#8b9aab" />
      <circle cx="50" cy="22" r="10" fill="#8b9aab" />
      <circle cx="14" cy="22" r="5" fill="#c9d3dd" />
      <circle cx="50" cy="22" r="5" fill="#c9d3dd" />
      <ellipse cx="32" cy="36" rx="20" ry="22" fill="#a8b6c4" />
      <ellipse cx="32" cy="42" rx="6" ry="7" fill="#2a2f38" />
      <circle cx="23" cy="32" r="2.5" fill="#0b0d10" />
      <circle cx="41" cy="32" r="2.5" fill="#0b0d10" />
      <circle cx="23.8" cy="31.2" r="0.8" fill="#ffffff" />
      <circle cx="41.8" cy="31.2" r="0.8" fill="#ffffff" />
    </svg>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="#top" className="flex items-center gap-3">
          <KoalaLogo />
          <span className="text-lg font-extrabold tracking-tight">
            Koala<span className="text-accent">Craft</span>
          </span>
        </a>
        <nav className="hidden items-center gap-8 text-sm text-gray-300 md:flex">
          <a href="#features" className="transition hover:text-white">Возможности</a>
          <a href="#servers" className="transition hover:text-white">Серверы</a>
          <a href="#start" className="transition hover:text-white">Как начать</a>
          <a href="#faq" className="transition hover:text-white">FAQ</a>
        </nav>
        <a
          href="#donate"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg transition hover:bg-accent/90"
        >
          Поддержать ❤️
        </a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute -right-40 top-40 h-[300px] w-[300px] rounded-full bg-purple/20 blur-3xl" />
      </div>
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2 md:py-28 md:items-center">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Minecraft · Windows · Бесплатно
          </div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            Minecraft <span className="gradient-text">без боли</span>
            <br />
            в один клик
          </h1>
          <p className="mt-5 max-w-lg text-lg text-gray-400">
            KoalaCraft Launcher сам скачает версию, загрузчик и моды, подберёт Java и запустит игру.
            Готовые сборки под наши серверы — Hitech, Techno Magic, Pixelmon и другие.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={DOWNLOAD_URL}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-base font-semibold text-bg glow-green transition hover:bg-accent/90"
            >
              ⬇ Скачать лаунчер
            </a>
            <a
              href="#servers"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-card px-6 py-3 text-base font-semibold text-gray-200 transition hover:border-white/30"
            >
              Смотреть серверы →
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-500">
            <span>✓ Без лицензии</span>
            <span>✓ Автообновления</span>
            <span>✓ Поддержка модов</span>
          </div>
        </div>
        <div className="relative flex justify-center">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-br from-accent/20 to-purple/20 blur-2xl" />
            <div className="rounded-3xl border border-white/10 bg-surface p-8">
              <div className="flex items-center justify-center">
                <KoalaLogo className="h-56 w-56 drop-shadow-[0_0_40px_rgba(34,197,94,0.35)]" />
              </div>
              <div className="mt-6 rounded-xl border border-white/5 bg-card p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Сборка</span>
                  <span className="font-semibold text-white">Forge 1.20.4 · JEI</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-bg">
                  <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-accent to-purple" />
                </div>
                <div className="mt-2 text-right text-xs text-gray-500">72% · скачивание модов…</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mx-auto mb-14 max-w-2xl text-center">
      <div className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">{eyebrow}</div>
      <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h2>
      {subtitle && <p className="mt-4 text-lg text-gray-400">{subtitle}</p>}
    </div>
  );
}

function Features() {
  return (
    <section id="features" className="border-t border-white/5 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionTitle
          eyebrow="Возможности"
          title="Всё, что нужно для игры"
          subtitle="Никаких ручных установок Forge, Fabric и Java. Лаунчер делает это за тебя."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="card-hover rounded-2xl border border-white/5 bg-card p-6"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-bg text-2xl">
                {f.icon}
              </div>
              <h3 className="text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Servers() {
  return (
    <section id="servers" className="border-t border-white/5 bg-surface/40 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionTitle
          eyebrow="Серверы"
          title="Играй на наших серверах"
          subtitle="Готовые сборки под каждый сервер — создаются в один клик в лаунчере."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVERS.map((s) => (
            <div
              key={s.name}
              className="card-hover relative overflow-hidden rounded-2xl border border-white/5 bg-card p-6"
            >
              <div
                className="absolute inset-x-0 top-0 h-1"
                style={{ background: s.color }}
              />
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-bold">{s.name}</h3>
                <span
                  className="rounded-md px-2 py-0.5 text-xs font-semibold"
                  style={{ background: `${s.color}22`, color: s.color }}
                >
                  {s.loader}
                </span>
              </div>
              <p className="text-sm text-gray-400">{s.desc}</p>
              <div className="mt-5 flex items-center justify-between text-sm">
                <span className="text-gray-500">Minecraft</span>
                <span className="font-mono text-gray-300">{s.version}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowToStart() {
  return (
    <section id="start" className="border-t border-white/5 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionTitle
          eyebrow="Как начать"
          title="Три шага до игры"
        />
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((st) => (
            <div key={st.n} className="relative rounded-2xl border border-white/5 bg-card p-8">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-2xl font-extrabold text-accent">
                {st.n}
              </div>
              <h3 className="text-lg font-bold">{st.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-400">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Donate() {
  return (
    <section id="donate" className="border-t border-white/5 py-24">
      <div className="mx-auto max-w-4xl px-6">
        <div className="relative overflow-hidden rounded-3xl border border-accent/20 bg-gradient-to-br from-accent/10 via-card to-purple/10 p-10 text-center glow-green">
          <div className="mb-4 text-5xl">❤️</div>
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
            Поддержи KoalaCraft
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-gray-300">
            Лаунчер и серверы бесплатны. Если хочешь помочь с оплатой хостинга и разработкой —
            отправь любую сумму через CloudTips (Т-Банк).
          </p>
          <a
            href="https://pay.cloudtips.ru/p/a578de1e"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-accent px-8 py-3 text-base font-semibold text-bg transition hover:bg-accent/90"
          >
            Поддержать проект
          </a>
          <div className="mt-4 text-xs text-gray-500">
            CloudTips · Т-Банк · безопасная оплата
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="border-t border-white/5 py-24">
      <div className="mx-auto max-w-3xl px-6">
        <SectionTitle eyebrow="FAQ" title="Частые вопросы" />
        <div className="space-y-3">
          {FAQ.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-xl border border-white/5 bg-card"
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-base font-semibold transition hover:bg-white/[0.02]"
                >
                  <span>{item.q}</span>
                  <span
                    className={`shrink-0 text-accent transition-transform duration-200 ${
                      isOpen ? 'rotate-45' : ''
                    }`}
                  >
                    ＋
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-gray-400">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 md:flex-row">
        <div className="flex items-center gap-3">
          <KoalaLogo className="h-8 w-8" />
          <span className="text-sm font-semibold">
            Koala<span className="text-accent">Craft</span> © {new Date().getFullYear()}
          </span>
        </div>
        <div className="flex gap-6 text-sm text-gray-500">
          <a href="#servers" className="hover:text-white">Серверы</a>
          <a href="#donate" className="hover:text-white">Донат</a>
          <a href="#faq" className="hover:text-white">FAQ</a>
        </div>
        <div className="text-xs text-gray-600">
          Minecraft — торговая марка Mojang AB. Проект не связан с Mojang.
        </div>
      </div>
    </footer>
  );
}