"use client";
import { useState, useEffect, useRef } from "react";
import {
  HeartPulse,
  BookOpen,
  PersonStanding,
  LibraryBig,
  Gamepad2,
  Settings,
  ChevronDown,
  Trophy,
  Star,
  Heart,
  LayoutGrid,
  Joystick,
  Zap,
  Brain,
  GraduationCap,
  Play,
  X,
  Menu,
  Sparkles,
  ChevronRight,
  Medal,
  ArrowRight,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import { signIn, signOut } from "next-auth/react";
import { games, cats, Data, Game } from "./catalog";
import { PlayGame } from "./play";
import { save } from "./actions";
import { Health } from "./health";
const nav = [
  "Моё здоровье",
  "Дневник",
  "Мой организм",
  "Библиотека",
  "Игровая",
];
const icons = [HeartPulse, BookOpen, PersonStanding, LibraryBig, Gamepad2];
const filters = [LayoutGrid, Joystick, Zap, Brain, GraduationCap];
const blank: Data = { fav: [], best: {}, entries: [], checks: [] };
function Mark() {
  return (
    <svg width="43" height="47" viewBox="0 0 46 50" fill="none">
      <defs>
        <linearGradient id="logo" x2=".8" y2="1">
          <stop stopColor="#ab80ff" />
          <stop offset="1" stopColor="#6741f6" />
        </linearGradient>
      </defs>
      <path
        fill="url(#logo)"
        d="M24 2C19 2 3 19 3 30a20 19 0 0 0 40 0C43 20 29 2 24 2"
      />
      <ellipse cx="16" cy="28" rx="2.4" ry="3.3" fill="white" />
      <ellipse cx="31" cy="28" rx="2.4" ry="3.3" fill="white" />
      <path
        d="M19 35Q23 40 28 35"
        stroke="white"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <path
        d="M10 23L15 16"
        stroke="#ffffff66"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
function beep(ok: boolean) {
  try {
    const a = new AudioContext(),
      o = a.createOscillator(),
      v = a.createGain();
    o.connect(v);
    v.connect(a.destination);
    v.gain.value = 0.045;
    o.frequency.value = ok ? 520 : 360;
    o.frequency.exponentialRampToValueAtTime(
      ok ? 980 : 220,
      a.currentTime + 0.22,
    );
    v.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.35);
    o.start();
    o.stop(a.currentTime + 0.36);
    o.onended = () => void a.close();
  } catch {}
}
export default function Home({
  name,
  enabled,
  initial,
}: {
  name: string;
  enabled: boolean;
  initial?: Data;
}) {
  const [page, setPage] = useState(4),
    [filter, setFilter] = useState(0),
    [menu, setMenu] = useState(false),
    [popup, setPopup] = useState(""),
    [game, setGame] = useState<Game | null>(null),
    [data, setData] = useState(initial || blank),
    [error, setError] = useState(""),
    [sound, setSound] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null),
    pending = useRef(Promise.resolve());
  useEffect(() => {
    try {
      if (!name)
        setData(
          JSON.parse(localStorage.getItem("glumi-guest") || "null") || blank,
        );
      setSound(localStorage.getItem("silent") !== "yes");
    } catch {
      setError("Хранилище браузера недоступно");
    }
  }, [name]);
  useEffect(() => {
    if (game || popup) dialog.current?.showModal();
    else dialog.current?.close();
  }, [game, popup]);
  function update(next: Partial<Data>) {
    const value = { ...data, ...next };
    setData(value);
    setError("");
    if (name)
      pending.current = pending.current
        .then(() => save(value))
        .catch(() => setError("Ошибка синхронизации. Повторите сохранение."));
    else
      try {
        localStorage.setItem("glumi-guest", JSON.stringify(value));
      } catch {
        setError("Не удалось сохранить на этом устройстве");
      }
  }
  function close() {
    setPopup("");
    setGame(null);
  }
  function go(i: number) {
    close();
    setPage(i);
    setMenu(false);
    window.scrollTo(0, 0);
  }
  function launch(g: Game) {
    if (sound) beep(true);
    setGame(g);
  }
  const stars = Object.values(data.best).reduce((a, b) => a + b, 0),
    total = Object.values(data.best).filter((n) => n > 0).length;
  const list = games.filter(
    (g) =>
      filter === 0 ||
      (filter === 5 && data.fav.includes(g.id)) ||
      g.cat === filter,
  );
  return (
    <>
      <div
        className={menu ? "shade active" : "shade"}
        onClick={() => setMenu(false)}
      />
      <aside className={menu ? "open" : ""}>
        <button className="brand" onClick={() => go(4)}>
          <Mark />
          Глюми
        </button>
        <nav>
          {nav.map((s, i) => {
            const I = icons[i];
            return (
              <button
                key={s}
                className={page === i ? "selected" : ""}
                onClick={() => go(i)}
              >
                <I />
                {s}
                {i === 4 && (
                  <Sparkles className="gold" fill="#ffca39" size={19} />
                )}
              </button>
            );
          })}
        </nav>
        <div className="sidebottom">
          <button
            className="friend"
            onClick={() => {
              setMenu(false);
              setPopup("tip");
            }}
          >
            <img alt="" src="/friend.jpg" />
            <strong>Привет, я Глюми!</strong>
            <span>
              Мой совет <ArrowRight size={15} />
            </span>
          </button>
          <button
            className="settings"
            onClick={() => {
              setMenu(false);
              setPopup("settings");
            }}
          >
            <Settings />
            Настройки
          </button>
        </div>
      </aside>
      <main>
        <header>
          <button
            className="hamb"
            aria-label="Меню"
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>
          <h1>
            {nav[page]}
            {page === 4 && <Sparkles fill="#ffc643" color="#ffc643" />}
          </h1>
          <div className="tools">
            <button className="points" onClick={() => setPopup("achievements")}>
              <Star fill="#ffcd46" stroke="#f9b427" />
              {stars}
            </button>
            <button
              className="awards"
              onClick={() => setPopup("achievements")}
              aria-label="Достижения"
            >
              <Trophy color="#ed9820" fill="#ffd252" />
              <span>Достижения</span>
            </button>
            <button
              className="account"
              aria-label="Профиль"
              onClick={() => setPopup("profile")}
            >
              <span className="avatar">
                <img src="/friend.jpg" alt="" />
              </span>
              <span>{name.split(" ")[0] || "Гость"}</span>
              <ChevronDown size={17} />
            </button>
          </div>
        </header>
        {error && (
          <button className="error" onClick={() => update({})}>
            {error}
          </button>
        )}
        {page === 4 ? (
          <>
            <section className="hero">
              <div className="badge">
                <Star size={17} fill="#ffdc55" color="#ffdc55" />
                Игра дня
              </div>
              <h2>Глюко-пилот</h2>
              <p>Собирай звёзды и обходи грозовые облака!</p>
              <button onClick={() => launch(games[28])}>
                <Play size={20} fill="currentColor" />
                Играть
              </button>
            </section>
            <div className="filters">
              {cats.map((s, i) => {
                const I = filters[i];
                return (
                  <button
                    key={s}
                    onClick={() => setFilter(i)}
                    className={filter === i ? "active" : ""}
                  >
                    <I />
                    {s}
                  </button>
                );
              })}
              <button
                className={filter === 5 ? "active" : ""}
                onClick={() => setFilter(filter === 5 ? 0 : 5)}
              >
                <Heart fill={filter === 5 ? "white" : "none"} />
                Избранное
              </button>
            </div>
            <section className="grid">
              {list.map((g) => {
                const fav = data.fav.includes(g.id);
                return (
                  <article key={g.id}>
                    <button className="card" onClick={() => launch(g)}>
                      <img src={g.img} alt="" />
                      <div className="caption">
                        <div>
                          <h3>{g.title}</h3>
                          <span className={"cat c" + g.cat}>
                            {
                              ["", "Аркада", "Реакция", "Логика", "Викторина"][
                                g.cat
                              ]
                            }
                          </span>
                        </div>
                        <span className="play">
                          <Play size={19} fill="currentColor" />
                        </span>
                      </div>
                    </button>
                    <button
                      className="heart"
                      aria-label={
                        (fav ? "Убрать из избранного: " : "В избранное: ") +
                        g.title
                      }
                      aria-pressed={fav}
                      onClick={() =>
                        update({
                          fav: fav
                            ? data.fav.filter((i) => i !== g.id)
                            : [...data.fav, g.id],
                        })
                      }
                    >
                      <Heart
                        size={19}
                        fill={fav ? "#fb557d" : "none"}
                        color={fav ? "#fb557d" : "#535069"}
                      />
                    </button>
                  </article>
                );
              })}
            </section>
            {!list.length && (
              <div className="panel">
                <h2>Здесь будут любимые игры</h2>
                <p>Нажми на сердечко на обложке игры.</p>
                <button className="primary" onClick={() => setFilter(0)}>
                  Все игры
                </button>
              </div>
            )}
          </>
        ) : (
          <Health page={page} data={data} update={update} go={go} />
        )}
        <footer>Создатель — Мамаджанов Абдурахмон Рустамович</footer>
      </main>
      <dialog
        ref={dialog}
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <div className="modal">
          <button className="close" aria-label="Закрыть" onClick={close}>
            <X />
          </button>
          {game && (
            <PlayGame
              g={game}
              record={data.best[game.id] || 0}
              onFinish={(n) => {
                if (sound) beep(n > 0);
                update({
                  best: {
                    ...data.best,
                    [game.id]: Math.max(n, data.best[game.id] || 0),
                  },
                });
              }}
            />
          )}
          {popup === "achievements" && (
            <>
              <h2>Достижения</h2>
              <p>
                Звёзды — сумма лучших результатов. Набери хотя бы одно очко в
                каждой игре!
              </p>
              <h3>
                Звёзд: {stars} · Игр: {total} из 30
              </h3>
              <progress max={30} value={total} />
              {games.map((g) => (
                <button
                  className="row"
                  key={g.id}
                  onClick={() => {
                    close();
                    launch(g);
                  }}
                >
                  <Medal color={data.best[g.id] ? "#ffad28" : "#bcbbce"} />
                  {g.title}
                  <b>{data.best[g.id] || 0} ★</b>
                  <ChevronRight size={16} />
                </button>
              ))}
            </>
          )}
          {popup === "profile" && (
            <>
              <h2>Профиль</h2>
              <h3>{name || "Гость"}</h3>
              <p>
                {name
                  ? "Дневник и игровой прогресс сохраняются в аккаунте."
                  : "Гостевые данные хранятся в этом браузере отдельно от аккаунта Google. На общем устройстве не оставляй сведения о здоровье."}
              </p>
              <button
                className="primary"
                onClick={() =>
                  name
                    ? signOut()
                    : enabled
                      ? signIn("google")
                      : setPopup("google")
                }
              >
                {name ? "Выйти" : "Войти через Google"}
              </button>
            </>
          )}
          {popup === "google" && (
            <>
              <h2>Вход через Google</h2>
              <p>
                Вход пока не настроен владельцем сервера. Необходимы ключи
                Google OAuth, NEXTAUTH_URL и NEXTAUTH_SECRET. Все разделы
                доступны в гостевом режиме.
              </p>
              <button className="primary" onClick={close}>
                Продолжить как гость
              </button>
            </>
          )}
          {popup === "settings" && (
            <>
              <h2>Настройки</h2>
              <button className="row" onClick={() => setPopup("profile")}>
                <UserRound />
                Аккаунт · {name || "Гость"}
                <ChevronRight />
              </button>
              <button
                className="row"
                onClick={() => {
                  localStorage.setItem("silent", sound ? "yes" : "no");
                  setSound(!sound);
                  if (!sound) beep(true);
                }}
              >
                {sound ? <Volume2 /> : <VolumeX />}Звуки игр:{" "}
                {sound ? "вкл." : "выкл."}
              </button>
              <button className="row" onClick={() => go(0)}>
                <HeartPulse />
                Мониторинг глюкозы
              </button>
              <button
                className="row"
                onClick={() => {
                  if (
                    confirm(
                      "Удалить все записи и игровой прогресс текущего профиля?",
                    )
                  )
                    update(blank);
                }}
              >
                Очистить данные профиля
              </button>
              <p>Создатель: Мамаджанов Абдурахмон Рустамович</p>
              <small>
                Графика игр: Twemoji © Twitter и другие участники,{" "}
                <a href="https://creativecommons.org/licenses/by/4.0/">
                  CC BY 4.0
                </a>
              </small>
            </>
          )}
          {popup === "tip" && (
            <>
              <h2>Совет от Глюми</h2>
              <img src="/friend.jpg" className="tipimg" alt="Глюми" />
              <p>{games[new Date().getDate() % 30].fact}</p>
              <button className="primary" onClick={() => go(3)}>
                Открыть библиотеку
              </button>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
