"use client";
import { useEffect, useState } from "react";
import { stats } from "./actions";
import type { Data, Entry } from "./catalog";
import { Activity, Trash2, Plus, Download, CheckCircle2 } from "lucide-react";
const books = [
  [
    "Когда люди узнали о диабете?",
    "В египетском папирусе Эберса (около 1550 года до н. э.) упоминается обильное мочеиспускание. Иногда его связывают с диабетом, но точный диагноз неизвестен. Позднее врач Аретей Каппадокийский описал жажду, потерю веса и частое мочеиспускание. Тогда ещё не различали современные типы диабета.",
  ],
  [
    "Как открыли инсулин",
    "В 1921 году в Торонто Фредерик Бантинг и Чарльз Бест работали в лаборатории Джона Маклеода. Биохимик Джеймс Коллип помог очистить экстракт. В январе 1922 года лечение получившимся препаратом помогло 14-летнему Леонарду Томпсону. В 1923 году Бантинг и Маклеод получили Нобелевскую премию.",
  ],
  [
    "История Ника Джонаса",
    "Музыкант Ник Джонас узнал о диабете 1 типа в 13 лет. Он продолжил выступать, а позже вместе с единомышленниками основал Beyond Type 1 — организацию поддержки людей с диабетом. Его история напоминает: диагноз не определяет, кем ты можешь стать.",
  ],
  [
    "Миф: всё из-за конфет?",
    "Нет. При диабете 1 типа иммунная система разрушает бета-клетки поджелудочной железы, которые вырабатывают инсулин. Генетические факторы играют роль. Учёные также изучают влияние окружающей среды, но точно назвать причину у отдельного человека обычно нельзя. Это не твоя вина.",
  ],
  [
    "Сенсор и глюкометр: почему цифры разные?",
    "Глюкометр определяет глюкозу в капиллярной крови, а сенсор — в межклеточной жидкости. При быстрых изменениях показания могут расходиться. Если самочувствие не соответствует сенсору, проверь уровень глюкометром по инструкции к устройству и следуй своему плану.",
  ],
  [
    "Книжная полка",
    "Рагнар Ханас, «Диабет 1 типа у детей, подростков и молодых людей» — о повседневных задачах семьи и взрослении. Гэри Шайнер, Think Like a Pancreas — о наблюдениях, дневнике и влиянии разных факторов на глюкозу. Выбирай актуальные издания и обсуждай изменения терапии со специалистом.",
  ],
];
const organs = [
  [
    "Глаза",
    "Длительно повышенная глюкоза может повредить сосуды сетчатки. Обсуди осмотр глазного дна с офтальмологом.",
  ],
  [
    "Сердце",
    "Контроль давления, липидов и регулярная посильная активность помогают заботиться о сосудах.",
  ],
  [
    "Почки",
    "Изменения могут протекать без симптомов. Спроси врача об анализе мочи на альбумин и оценке функции почек.",
  ],
  [
    "Стопы",
    "Обращай внимание на кожу и чувствительность стоп. Если ранка не заживает, обратись к врачу.",
  ],
];
const date = (n: number) =>
  new Date(n).toLocaleString("ru-RU", {
    dateStyle: "short",
    timeStyle: "short",
  });
const fmt = (n: number) => n.toFixed(1).replace(".", ",");
type Point = { time: number; value: number };
function Body({
  data,
  update,
}: {
  data: Data;
  update: (v: Partial<Data>) => void;
}) {
  const [v, set] = useState(6.5),
    [focus, select] = useState(0);
  return (
    <>
      <section className="panel">
        <h2>Как глюкоза влияет на самочувствие?</h2>
        <p>
          Учебная модель, а не прогноз. Симптомы индивидуальны. Одно измерение
          не показывает риск или степень осложнений.
        </p>
        <div className="bodymodel">
          <svg viewBox="0 0 190 320" width="185" className="figure">
            <defs>
              <linearGradient id="figure">
                <stop stopColor="#724cef" />
                <stop offset="0.5" stopColor="#c7baff" />
                <stop offset="1" stopColor="#7752e8" />
              </linearGradient>
            </defs>
            <g fill="url(#figure)">
              <circle cx="95" cy="42" r="35" />
              <rect x="52" y="79" width="86" height="121" rx="35" />
              <rect x="56" y="166" width="34" height="140" rx="16" />
              <rect x="100" y="166" width="34" height="140" rx="16" />
              <rect
                x="39"
                y="85"
                width="25"
                height="111"
                rx="12"
                transform="rotate(14 39 85)"
              />
              <rect
                x="126"
                y="85"
                width="25"
                height="111"
                rx="12"
                transform="rotate(-14 151 85)"
              />
            </g>
            <g fill="#382480">
              <circle cx="82" cy="39" r="4" />
              <circle cx="108" cy="39" r="4" />
              <path
                d={
                  v < 3.9 || v > 10
                    ? "M85 60 Q95 49 105 60"
                    : "M85 55 Q95 67 105 55"
                }
                fill="none"
                stroke="#382480"
                strokeWidth="3"
              />
            </g>
            <path
              className="beat"
              style={{ animationDuration: v < 3.9 ? ".5s" : "1.4s" }}
              d="M96 108 C80 90 70 111 96 126 C122 111 112 90 96 108"
              fill="#ff5379"
            />
            <g fill="#cb537e">
              <ellipse cx="76" cy="152" rx="9" ry="14" />
              <ellipse cx="114" cy="152" rx="9" ry="14" />
            </g>
            {[42, 111, 152, 289].map((y, i) => (
              <ellipse
                key={i}
                onClick={() => select(i)}
                cx="95"
                cy={y}
                rx="44"
                ry="24"
                stroke={focus === i ? "#ffae21" : "transparent"}
                strokeWidth="4"
                fill="transparent"
                cursor="pointer"
              />
            ))}
          </svg>
          <div>
            <h2>{fmt(v)} ммоль/л</h2>
            <input
              aria-label="Глюкоза в модели"
              type="range"
              min="2"
              max="30"
              step="0.1"
              value={v}
              onChange={(e) => set(+e.target.value)}
            />
            <p>
              {v < 3.9
                ? "Низкий уровень. Возможны дрожь, потливость, спутанность сознания."
                : v > 10
                  ? "Повышенный уровень. Возможны жажда, усталость, частое мочеиспускание."
                  : "В пределах общего ориентира для многих людей с диабетом. Личные цели определяет врач."}
            </p>
            <div className="choices">
              {organs.map(([s], i) => (
                <button
                  key={s}
                  className={i === focus ? "primary" : ""}
                  onClick={() => select(i)}
                >
                  {s}
                </button>
              ))}
            </div>
            <p>{organs[focus][1]}</p>
          </div>
        </div>
      </section>
      <section className="panel">
        <h2>План профилактики · {data.checks.length} из 4</h2>
        <p>
          Отмечай темы, которые уже обсудили с врачом. Сроки проверок зависят от
          возраста и стажа диабета.
        </p>
        <progress value={data.checks.length} max={4} />
        {organs.map(([s]) => (
          <button
            className="row"
            key={s}
            onClick={() =>
              update({
                checks: data.checks.includes(s)
                  ? data.checks.filter((a) => a !== s)
                  : [...data.checks, s],
              })
            }
          >
            <CheckCircle2
              color={data.checks.includes(s) ? "#10bc88" : "#c4c1d3"}
            />
            {s}
          </button>
        ))}
      </section>
    </>
  );
}
function Monitor({ data, go }: { data: Data; go: (i: number) => void }) {
  const [source, setSource] = useState<{ url: string; token: string } | null>(
      null,
    ),
    [readings, setReadings] = useState<Point[]>([]),
    [status, setStatus] = useState(""),
    [now, tick] = useState(Date.now()),
    [summary, put] = useState<Awaited<ReturnType<typeof stats>>>(null);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!source) return;
    let active = true;
    async function sync() {
      try {
        const url = new URL("/api/v1/entries/sgv.json?count=288", source!.url);
        if (source!.token) url.searchParams.set("token", source!.token);
        const res = await fetch(url, {
          cache: "no-store",
          referrerPolicy: "no-referrer",
          redirect: "error",
          credentials: "omit",
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) throw Error();
        const entries = await res.json();
        const points: Point[] = entries
          .filter(
            (e: { date: number; sgv: number }) =>
              Number.isFinite(e.date) &&
              e.date > 0 &&
              e.date <= Date.now() + 60000 &&
              Number.isFinite(e.sgv) &&
              e.sgv >= 20 &&
              e.sgv <= 1000,
          )
          .map((e: { date: number; sgv: number }) => ({
            time: e.date,
            value: e.sgv / 18,
          }));
        if (!points.length) throw Error();
        if (active) {
          setReadings(points.sort((a, b) => b.time - a.time));
          setStatus("Подключено · обновление каждые 5 минут");
        }
      } catch {
        if (active) {
          setStatus(
            "Обновление не удалось. Проверь адрес, токен, данные и разрешение CORS на сервере.",
          );
          setReadings([]);
        }
      }
    }
    sync();
    const id = setInterval(sync, 300000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [source]);
  const list = source ? readings : data.entries,
    latest = list[0];
  useEffect(() => {
    let ok = true;
    put(null);
    if (list.length)
      stats(list.slice(0, 1500).map((p) => [p.time, p.value]))
        .then((s) => {
          if (ok) put(s);
        })
        .catch(() => {});
    return () => {
      ok = false;
    };
  }, [list, now]);
  const points = list.filter((p) => now - p.time < 86400000),
    top = Math.max(14, ...points.map((p) => p.value));
  return (
    <>
      <section className="panel">
        <h2>
          <Activity />{" "}
          {source ? "Сенсор · Nightscout" : "Последняя запись дневника"}
        </h2>
        {latest ? (
          <>
            <h1>{fmt(latest.value)} ммоль/л</h1>
            <p>
              {date(latest.time)}{" "}
              {now - latest.time > 900000 && " · Устаревшие данные"}
            </p>
            <h3>За 24 часа</h3>
            <svg viewBox="0 0 640 170" width="100%">
              <rect
                x="40"
                y={145 - (130 * 10) / top}
                width="584"
                height={(130 * 6.1) / top}
                fill="#e2faf1"
              />
              {[3.9, 10, top].map((v) => (
                <text key={v} x="1" y={150 - (130 * v) / top} fontSize="12">
                  {fmt(v)}
                </text>
              ))}
              {points.map((p, i) => (
                <circle
                  key={i}
                  cx={624 - ((now - p.time) / 86400000) * 584}
                  cy={145 - (p.value * 130) / top}
                  r="3.8"
                  fill="#7754ec"
                >
                  <title>
                    {date(p.time)} · {fmt(p.value)}
                  </title>
                </circle>
              ))}
              <text x="40" y="165" fontSize="12">
                −24 ч
              </text>
              <text x="574" y="165" fontSize="12">
                сейчас
              </text>
            </svg>
            {summary && (
              <p>
                Измерений: {summary.count} · Среднее: {fmt(summary.avg)} ммоль/л
                · В диапазоне 3,9–10: {summary.inside}% измерений (не доля
                времени).
              </p>
            )}
          </>
        ) : (
          <p>Показаний пока нет. Подключи сенсор или внеси замер вручную.</p>
        )}
        <button className="primary" onClick={() => go(1)}>
          <Plus />В дневник
        </button>
      </section>
      <section className="panel">
        <h2>Подключение мониторинга</h2>
        <p>
          Для Libre, iCan i3, LumiFlex и других устройств нужен совместимый
          источник, уже передающий данные в Nightscout. Прямого сопряжения по
          Bluetooth нет. Альтернатива — CSV или ручной ввод в дневнике.
        </p>
        <p>
          Токен только для чтения передаётся напрямую на указанный сервер. Вводи
          только адрес своего сервера HTTPS. Сеанс длится до ухода из раздела.
        </p>
        {source ? (
          <button
            className="primary"
            onClick={() => {
              setSource(null);
              setReadings([]);
              setStatus("");
            }}
          >
            Отключить
          </button>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              try {
                const u = new URL(String(f.get("url")));
                if (u.protocol !== "https:" || u.username || u.password)
                  throw Error();
                setSource({
                  url: u.origin,
                  token: String(f.get("token")).trim(),
                });
                setStatus("Подключение…");
              } catch {
                setStatus("Укажи корректный адрес HTTPS");
              }
            }}
          >
            <input
              type="url"
              placeholder="https://example.com"
              name="url"
              required
            />
            <input
              name="token"
              type="password"
              autoComplete="off"
              placeholder="Токен чтения (если нужен)"
            />
            <button className="primary">Подключить</button>
          </form>
        )}
        <p>{status}</p>
      </section>
    </>
  );
}
function Diary({
  data,
  update,
}: {
  data: Data;
  update: (v: Partial<Data>) => void;
}) {
  const [msg, set] = useState("");
  function add(entries: Entry[]) {
    const all = [...entries, ...data.entries];
    if (all.length > 1500) {
      set(
        "Лимит дневника — 1500 записей. Выгрузи архив и удали лишние записи.",
      );
      return;
    }
    update({ entries: all.sort((a, b) => b.time - a.time) });
    set("Добавлено записей: " + entries.length);
  }
  return (
    <>
      <section className="panel">
        <h2>Новый замер</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            add([
              {
                time: Date.now(),
                value: Number(f.get("value")),
                note: String(f.get("note")),
                carbs: Number(f.get("carbs")),
                insulin: Number(f.get("insulin")),
              },
            ]);
            e.currentTarget.reset();
          }}
        >
          <label>
            Глюкоза, ммоль/л
            <input
              required
              type="number"
              name="value"
              min="0.1"
              max="60"
              step="0.1"
            />
          </label>
          <label>
            Углеводы, г
            <input type="number" name="carbs" min="0" max="999" step="0.1" />
          </label>
          <label>
            Введено инсулина, ед.
            <input type="number" name="insulin" min="0" max="999" step="0.01" />
          </label>
          <input
            name="note"
            maxLength={100}
            placeholder="Еда, активность, настроение"
          />
          <button className="primary">
            <Plus />
            Записать сейчас
          </button>
        </form>
        <details>
          <summary>Импорт и экспорт CSV</summary>
          <p>
            Формат: дата ISO;глюкоза (ммоль/л);углеводы;инсулин;заметка.
            Обязательны только первые две колонки. Пример:
            2025-11-04T14:00:00Z;6,2
          </p>
          <input
            type="file"
            accept=".csv"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              e.target.value = "";
              try {
                if (file.size > 500000) throw Error();
                const rows = (await file.text())
                  .trim()
                  .split(/\r?\n/)
                  .filter((s) => !s.startsWith("Дата;"))
                  .map((s) => {
                    const [d, v, c = "0", u = "0", note = ""] = s.split(";");
                    const time = Date.parse(d),
                      [value, carbs, insulin] = [v, c, u].map((x) =>
                        Number(x.replace(",", ".")),
                      );
                    if (
                      !time ||
                      time > Date.now() ||
                      !(
                        value > 0 &&
                        value <= 60 &&
                        carbs >= 0 &&
                        carbs <= 999 &&
                        insulin >= 0 &&
                        insulin <= 999
                      )
                    )
                      throw Error();
                    return {
                      time,
                      value,
                      carbs,
                      insulin,
                      note: note.slice(0, 100),
                    };
                  });
                add(rows);
              } catch {
                set(
                  "Импорт отменён. Проверь формат, дату и единицы измерения.",
                );
              }
            }}
          />
          <a
            className="primary"
            download="glumi.csv"
            href={
              "data:text/csv;charset=utf-8," +
              encodeURIComponent(
                "Дата;Глюкоза;Углеводы;Инсулин;Заметка\n" +
                  data.entries
                    .map((e) =>
                      [
                        new Date(e.time).toISOString(),
                        e.value,
                        e.carbs,
                        e.insulin,
                        e.note
                          .replaceAll(";", ",")
                          .replace(/^\s*[=+@-]/, "'$&"),
                      ].join(";"),
                    )
                    .join("\n"),
              )
            }
          >
            <Download />
            Скачать CSV
          </a>
        </details>
        <p>{msg}</p>
      </section>
      <div className="panel">
        <h2>История · {data.entries.length}</h2>
        {data.entries.map((e, i) => (
          <div key={i} className="row">
            <div>
              {date(e.time)} · {fmt(e.value)} ммоль/л
              <br />
              <small>
                {e.carbs} г · {e.insulin} ед. {e.note}
              </small>
            </div>
            <button
              aria-label="Удалить запись"
              onClick={() =>
                confirm("Удалить замер?") &&
                update({ entries: data.entries.filter((_, j) => i !== j) })
              }
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
export function Health({
  page,
  data,
  update,
  go,
}: {
  page: number;
  data: Data;
  update: (v: Partial<Data>) => void;
  go: (i: number) => void;
}) {
  return (
    <>
      {page === 0 ? (
        <Monitor data={data} go={go} />
      ) : page === 1 ? (
        <Diary data={data} update={update} />
      ) : page === 2 ? (
        <Body data={data} update={update} />
      ) : (
        <section className="panel">
          <h2>Диабет: люди и открытия</h2>
          {books.map(([title, text]) => (
            <details key={title}>
              <summary>{title}</summary>
              <p>{text}</p>
            </details>
          ))}
          <p>
            Подробнее:{" "}
            <a href="https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/type-1-diabetes">
              NIDDK
            </a>{" "}
            ·{" "}
            <a href="https://www.nobelprize.org/prizes/medicine/1923/summary/">
              Нобелевская премия
            </a>{" "}
            · <a href="https://beyondtype1.org/">Beyond Type 1</a>
          </p>
        </section>
      )}
      <p>
        Глюми — дневник и учебный помощник, не медицинское устройство. Нет
        экстренных оповещений. Не меняй дозы по приложению. При плохом
        самочувствии проверь глюкозу по инструкции к прибору, сообщи близким и
        следуй плану врача. При потере сознания, судорогах или затруднённом
        дыхании вызови экстренную помощь.
      </p>
    </>
  );
}
