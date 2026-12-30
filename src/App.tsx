import { useEffect, useState, type FormEvent } from 'react';

// Ссылка на установщик из GitHub Releases
const DOWNLOAD_URL =
  'https://github.com/Koala-Games/koalacraft-launcher-releases/releases/download/v1.1.1/KoalaCraft-Launcher-Setup-1.1.1.exe';

// Адрес backend API (локально; позже можно переопределить через VITE_API_URL)
const API_URL =
  (import.meta as unknown as { env?: Record<string, string> }).env
    ?.VITE_API_URL || 'https://koalacraft-api.fly.dev';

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
  { icon: '🔐', title: 'Авторизация', desc: 'Единый аккаунт на сайте и в лаунчере, UUID сохраняется автоматически.' },
  { icon: '🧩', title: 'Поддержка модов', desc: 'Forge, Fabric, NeoForge и Vanilla — всё в одном лаунчере.' },
  { icon: '⚙️', title: 'Гибкие настройки', desc: 'Выделяй память, указывай Java, выбирай папку игры.' },
  { icon: '🆓', title: 'Бесплатно', desc: 'Лаунчер и серверы — бесплатно. Донат только по желанию.' },
];

const STEPS = [
  { n: '1', title: 'Скачай лаунчер', desc: 'Скачай KoalaCraft Launcher для Windows и запусти установщик.' },
  { n: '2', title: 'Войди и выбери сборку', desc: 'Войди в аккаунт KoalaCraft и выбери Vanilla или сборку под сервер.' },
  { n: '3', title: 'Нажми «Играть»', desc: 'Лаунчер сам скачает файлы и запустит Minecraft.' },
];

const FAQ = [
  { q: 'Нужна ли лицензия Minecraft?', a: 'Нет, лаунчер работает с оффлайн-аккаунтом KoalaCraft. Достаточно зарегистрироваться на сайте и указать ник.' },
  { q: 'Зачем аккаунт на сайте?', a: 'Аккаунт хранит ваш ник и UUID, который используется лаунчером и серверами. Один аккаунт — один UUID.' },
  { q: 'Какая Java нужна?', a: 'Для 1.20.4 и большинства сборок — Java 17. Для старых версий (1.12.2) может понадобиться Java 8.' },
  { q: 'Где хранятся файлы игры?', a: 'В папке, которую ты укажешь в настройках лаунчера. По умолчанию — Documents\\KoalaCraft.' },
  { q: 'Как добавить свои моды?', a: 'В разделе «Сборки» создай сборку и добавь .jar файлы модов. При запуске они скопируются в mods.' },
];

type User = {
  id: number;
  username: string;
  email?: string | null;
  uuid: string;
  createdAt?: number;
};

function safeGetUser(): User | null {
  try {
    const raw = localStorage.getItem('koalacraft_user');
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function safeGetToken(): string | null {
  try {
    return localStorage.getItem('koalacraft_token');
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(safeGetUser);
  const [token, setToken] = useState<string | null>(safeGetToken);
  const [authModal, setAuthModal] = useState<'login' | 'register' | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);

  // При загрузке, если есть токен, проверяем его на сервере
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('unauthorized');
        const data = (await res.json()) as { user: User };
        if (!cancelled && data.user) {
          setUser(data.user);
          localStorage.setItem('koalacraft_user', JSON.stringify(data.user));
        }
      })
      .catch(() => {
        // Если backend недоступен или токен устарел — не рушим UI,
        // оставляем кэшированного пользователя до явного выхода.
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  function handleAuthSuccess(newToken: string, newUser: User) {
    setToken(newToken);
    setUser(newUser);
    try {
      localStorage.setItem('koalacraft_token', newToken);
      localStorage.setItem('koalacraft_user', JSON.stringify(newUser));
    } catch {
      // ignore storage errors
    }
    setAuthModal(null);
    setProfileOpen(true);
  }

  function handleLogout() {
    setUser(null);
    setToken(null);
    setProfileOpen(false);
    try {
      localStorage.removeItem('koalacraft_token');
      localStorage.removeItem('koalacraft_user');
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-bg overflow-x-hidden">
      <Nav
        user={user}
        onLogin={() => setAuthModal('login')}
        onRegister={() => setAuthModal('register')}
        onProfile={() => setProfileOpen(true)}
        onLogout={handleLogout}
      />
      <Hero
        user={user}
        onRegister={() => setAuthModal('register')}
        onProfile={() => setProfileOpen(true)}
      />
      <Features />
      <Servers />
      <HowToStart />
      <Donate />
      <Faq />
      <Footer />

      {authModal && (
        <AuthModal
          mode={authModal}
          onSwitchMode={(m) => setAuthModal(m)}
          onClose={() => setAuthModal(null)}
          onSuccess={handleAuthSuccess}
        />
      )}

      {profileOpen && user && (
        <ProfileModal user={user} onClose={() => setProfileOpen(false)} onLogout={handleLogout} />
      )}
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

function Nav({
  user,
  onLogin,
  onRegister,
  onProfile,
  onLogout,
}: {
  user: User | null;
  onLogin: () => void;
  onRegister: () => void;
  onProfile: () => void;
  onLogout: () => void;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <a href="#top" className="flex items-center gap-3">
          <KoalaLogo />
          <span className="text-lg font-extrabold tracking-tight">
            Koala<span className="text-accent">Craft</span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 text-sm text-gray-300 lg:flex">
          <a href="#features" className="transition hover:text-white">Возможности</a>
          <a href="#servers" className="transition hover:text-white">Серверы</a>
          <a href="#start" className="transition hover:text-white">Как начать</a>
          <a href="#faq" className="transition hover:text-white">FAQ</a>
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <button
                onClick={onProfile}
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-card px-3 py-2 text-sm font-semibold text-gray-200 transition hover:border-accent/40"
                title="Личный кабинет"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/15 text-xs font-bold text-accent">
                  {user.username.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.username}</span>
              </button>
              <button
                onClick={onLogout}
                className="hidden rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-400 transition hover:border-white/25 hover:text-white sm:block"
                title="Выйти"
              >
                Выйти
              </button>
            </>
          ) : (
            <>
              <button
                onClick={onLogin}
                className="rounded-lg border border-white/10 bg-card px-3.5 py-2 text-sm font-semibold text-gray-200 transition hover:border-white/30"
              >
                Войти
              </button>
              <button
                onClick={onRegister}
                className="hidden rounded-lg border border-accent/40 bg-accent/10 px-3.5 py-2 text-sm font-semibold text-accent transition hover:bg-accent/20 sm:block"
              >
                Регистрация
              </button>
            </>
          )}

          <a
            href="#donate"
            className="rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-bg transition hover:bg-accent/90"
          >
            Поддержать ❤️
          </a>
        </div>
      </div>
    </header>
  );
}

function Hero({
  user,
  onRegister,
  onProfile,
}: {
  user: User | null;
  onRegister: () => void;
  onProfile: () => void;
}) {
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

          {user && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-accent/25 bg-accent/10 px-4 py-2 text-sm text-gray-200">
              <span>Вы вошли как <b className="text-accent">{user.username}</b>.</span>
              <button onClick={onProfile} className="underline hover:text-white">
                Открыть профиль
              </button>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={DOWNLOAD_URL}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-base font-semibold text-bg glow-green transition hover:bg-accent/90"
            >
              ⬇ Скачать лаунчер
            </a>
            {user ? (
              <button
                onClick={onProfile}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-card px-6 py-3 text-base font-semibold text-gray-200 transition hover:border-white/30"
              >
                Мой профиль →
              </button>
            ) : (
              <button
                onClick={onRegister}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-card px-6 py-3 text-base font-semibold text-gray-200 transition hover:border-white/30"
              >
                Создать аккаунт →
              </button>
            )}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-500">
            <span>✓ Единый аккаунт и UUID</span>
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
            <div key={f.title} className="card-hover rounded-2xl border border-white/5 bg-card p-6">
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
            <div key={s.name} className="card-hover relative overflow-hidden rounded-2xl border border-white/5 bg-card p-6">
              <div className="absolute inset-x-0 top-0 h-1" style={{ background: s.color }} />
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
        <SectionTitle eyebrow="Как начать" title="Три шага до игры" />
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
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Поддержи KoalaCraft</h2>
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
          <div className="mt-4 text-xs text-gray-500">CloudTips · Т-Банк · безопасная оплата</div>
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
              <div key={item.q} className="overflow-hidden rounded-xl border border-white/5 bg-card">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-base font-semibold transition hover:bg-white/[0.02]"
                >
                  <span>{item.q}</span>
                  <span className={`shrink-0 text-accent transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}>
                    ＋
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-gray-400">{item.a}</div>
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

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/10 bg-surface p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">{title}</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-white/5 hover:text-white"
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function AuthModal({
  mode,
  onSwitchMode,
  onClose,
  onSuccess,
}: {
  mode: 'login' | 'register';
  onSwitchMode: (mode: 'login' | 'register') => void;
  onClose: () => void;
  onSuccess: (token: string, user: User) => void;
}) {
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const url =
        mode === 'login' ? `${API_URL}/api/auth/login` : `${API_URL}/api/auth/register`;
      const body =
        mode === 'login'
          ? { login: identifier.trim(), password }
          : { username: username.trim(), email: email.trim() || undefined, password };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        user?: User;
        error?: string;
      };

      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || `Ошибка сервера (${res.status})`);
      }

      onSuccess(data.token, data.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Неизвестная ошибка';
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        setError(`Нет связи с сервером авторизации (${API_URL}). Запущен ли backend?`);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalShell title={mode === 'login' ? 'Вход в KoalaCraft' : 'Регистрация'} onClose={onClose}>
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-bg p-1">
        <button
          type="button"
          onClick={() => {
            setError(null);
            onSwitchMode('login');
          }}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            mode === 'login' ? 'bg-card text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          Вход
        </button>
        <button
          type="button"
          onClick={() => {
            setError(null);
            onSwitchMode('register');
          }}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            mode === 'register' ? 'bg-card text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          Регистрация
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'login' ? (
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-400">Ник или Email</label>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              autoFocus
              className="w-full rounded-lg border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-accent"
              placeholder="KoalaPlayer"
            />
          </div>
        ) : (
          <>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-400">
                Ник (3–16 символов)
              </label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
                minLength={3}
                maxLength={16}
                className="w-full rounded-lg border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-accent"
                placeholder="KoalaPlayer"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-400">
                Email (необязательно)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-accent"
                placeholder="you@example.com"
              />
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-400">
            Пароль {mode === 'register' ? '(минимум 6 символов)' : ''}
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full rounded-lg border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-accent"
            placeholder="••••••"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-accent py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-60"
        >
          {loading
            ? 'Подождите…'
            : mode === 'login'
              ? 'Войти'
              : 'Создать аккаунт'}
        </button>
      </form>

      <div className="mt-4 text-center text-xs text-gray-500">
        Сервер авторизации: <span className="font-mono text-gray-400">{API_URL}</span>
      </div>
    </ModalShell>
  );
}

function ProfileModal({
  user,
  onClose,
  onLogout,
}: {
  user: User;
  onClose: () => void;
  onLogout: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copyUuid() {
    try {
      await navigator.clipboard.writeText(user.uuid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback ниже
    }
  }

  return (
    <ModalShell title="Личный кабинет" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-card p-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-xl font-extrabold text-accent">
            {user.username.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate text-base font-bold">{user.username}</div>
            <div className="truncate text-xs text-gray-400">
              {user.email ? user.email : 'Email не указан'}
            </div>
          </div>
        </div>

        <div>
          <div className="mb-1 text-xs font-medium text-gray-400">
            UUID аккаунта (Minecraft offline-mode)
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-bg p-2.5">
            <code className="flex-1 truncate font-mono text-xs text-accent">{user.uuid}</code>
            <button
              onClick={copyUuid}
              className="shrink-0 rounded-md border border-white/10 px-2.5 py-1 text-xs font-medium text-gray-300 transition hover:border-accent/40 hover:text-white"
            >
              {copied ? 'Скопировано ✓' : 'Копировать'}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-gray-500">
            Этот UUID привязан к нику и используется лаунчером и серверами KoalaCraft.
          </p>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <a
            href={DOWNLOAD_URL}
            className="flex items-center justify-center gap-2 rounded-lg bg-accent py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90"
          >
            ⬇ Скачать лаунчер
          </a>
          <button
            onClick={onLogout}
            className="rounded-lg border border-white/10 py-2.5 text-sm font-semibold text-gray-300 transition hover:border-red-500/40 hover:text-red-300"
          >
            Выйти из аккаунта
          </button>
        </div>
      </div>
    </ModalShell>
  );
}