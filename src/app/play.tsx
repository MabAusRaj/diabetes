"use client";
import { useEffect, useState, useCallback } from "react";
import { Play, Star } from "lucide-react";
import { Arcade } from "./arcade";
import { Game, quiz } from "./catalog";
const shuffle = <T,>(a: T[]) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
function Icon({ s }: { s: string }) {
  return s.codePointAt(0)! > 9000 ? (
    <img alt={s} src={"/items/" + s.codePointAt(0)!.toString(16) + ".png"} />
  ) : (
    <>{s}</>
  );
}
function Board({ g, end }: { g: Game; end: (n: number) => void }) {
  const m = g.mode,
    mem = m === "memory",
    tap = ["tap", "switch", "burst"].includes(m),
    seq = m === "sequence" || m === "reverse",
    pulse = m === "pulse",
    timer = m === "timer";
  const symbols = Array.from(g.good.replaceAll("\ufe0f", ""));
  const [cards, setCards] = useState(() => shuffle([...symbols, ...symbols]));
  const [open, setOpen] = useState<number[]>([]),
    [done, setDone] = useState<number[]>([]),
    [round, setRound] = useState(0),
    [score, setScore] = useState(0),
    [hint, setHint] = useState(""),
    [time, setTime] = useState(0),
    [show, setShow] = useState(true);
  const [questions] = useState(() =>
    shuffle(
      g.id === 27
        ? quiz
        : quiz.slice(
            g.id === 11 ? 0 : g.id === 19 ? 3 : 6,
            g.id === 11 ? 3 : g.id === 19 ? 6 : 9,
          ),
    ),
  );
  const max = m === "quiz" ? questions.length : tap ? 15 : seq ? 5 : 8;
  const [seed, setSeed] = useState(() => Math.random());
  const random = (i: number) =>
    Math.abs(Math.sin(seed * 1000 + i * 357) * 43575) % 1;
  const pick = (n: number, i = 0) => Math.floor(random(i) * n);
  const code = String(pick(899) + 100),
    target = 1 + pick(3),
    period = g.id === 26 ? 6 : 2.35;
  const pos = (1 - Math.cos((time * Math.PI * 2) / period)) / 2;
  const line = Array.from(
    { length: 3 + Math.floor(round / 2) },
    (_, i) => symbols[pick(symbols.length, i)],
  );
  const answer = m === "reverse" ? line.slice().reverse() : line;
  const food = Array.from({ length: 7 }, (_, i) => symbols[pick(2, i)]);
  const correct =
    m === "quiz"
      ? questions[round][1]
      : m === "key"
        ? code
        : m === "sort"
          ? symbols[Number(food.filter((x) => x === symbols[1]).length >= 4)]
          : m === "switch" && round % 2
            ? g.bad
            : g.good;
  const choices =
    m === "quiz"
      ? questions[round].slice(1)
      : m === "key"
        ? [code, String(+code + 1), String(+code - 10), String(+code + 100)]
        : symbols;
  function check(ok: boolean) {
    if (hint) return;
    setHint(
      ok ? "Верно!" : m === "quiz" ? "Ответ: " + correct : "Попробуй ещё раз!",
    );
    if (ok) setScore((s) => s + 1);
  }
  useEffect(() => {
    if (!hint) return;
    const id = setTimeout(
      () => {
        if (round + 1 >= max) end(score);
        else {
          setRound((r) => r + 1);
          setHint("");
          setShow(true);
          setTime(0);
          setSeed(Math.random());
          setOpen([]);
        }
      },
      m === "quiz" ? 1350 : 420,
    );
    return () => clearTimeout(id);
  }, [hint, round, max, end, score, m]);
  useEffect(() => {
    if (!seq || !show) return;
    const id = setTimeout(() => setShow(false), 2600);
    return () => clearTimeout(id);
  }, [round, seq, show]);
  useEffect(() => {
    if (hint || (!pulse && !timer && !tap)) return;
    const start = performance.now();
    const id = setInterval(() => {
      let seconds = (performance.now() - start) / 1000;
      setTime(seconds);
      if (
        (tap && seconds > Math.max(0.85, 2.2 - round * 0.09)) ||
        (timer && seconds > target + 1) ||
        (pulse && seconds > period * 2)
      )
        setHint("Время вышло");
    }, 25);
    return () => clearInterval(id);
  }, [round, hint, pulse, timer, tap, target, period]);
  useEffect(() => {
    if (!mem || open.length !== 2) return;
    const id = setTimeout(() => {
      if (cards[open[0]] === cards[open[1]]) {
        setDone((d) => d.concat(open));
        if (done.length + 2 === cards.length)
          end(Math.max(1, cards.length * 2 - round));
      } else if (g.id === 22) {
        const rest = shuffle(cards.filter((_, i) => !done.includes(i)));
        setCards(cards.map((s, i) => (done.includes(i) ? s : rest.pop()!)));
      }
      setOpen([]);
    }, 620);
    return () => clearTimeout(id);
  }, [mem, open, done, cards, g.id, end, round]);
  return (
    <div className="board">
      <b>
        {mem
          ? "Ходы: " + round
          : `Раунд ${round + 1} / ${max} · Очки: ${score}`}
      </b>
      {mem ? (
        <div className="tiles">
          {cards.map((s, i) => (
            <button
              key={i}
              disabled={done.includes(i)}
              onClick={() => {
                if (open.length >= 2 || open.includes(i)) return;
                if (open.length) setRound((r) => r + 1);
                setOpen([...open, i]);
              }}
            >
              {done.includes(i) || open.includes(i) ? <Icon s={s} /> : "?"}
            </button>
          ))}
        </div>
      ) : (
        <>
          <h3>
            {hint ||
              (m === "quiz" ? (
                questions[round][0]
              ) : m === "key" ? (
                "Замок: " + code
              ) : m === "sort" ? (
                "Чего больше?"
              ) : seq ? (
                show ? (
                  "Запоминай!"
                ) : (
                  "Повтори: " + open.length + " / " + line.length
                )
              ) : timer ? (
                `Цель: ${target} с`
              ) : pulse ? (
                "Поймай зелёную зону"
              ) : (
                <>
                  Найди <Icon s={correct} />
                </>
              ))}
          </h3>
          {seq || m === "sort" ? (
            <div className="line">
              {(seq ? (show ? line : open.map((i) => symbols[i])) : food).map(
                (s, i) => (
                  <Icon s={s} key={i} />
                ),
              )}
            </div>
          ) : null}
          {tap ? (
            <div className="tiles nine">
              {Array.from({ length: 9 }, (_, i) => {
                const ok =
                  i === pick(9) || (m === "burst" && i === (pick(9) + 3) % 9);
                return (
                  <button key={i} onClick={() => check(ok)}>
                    <Icon
                      s={ok ? correct : correct === g.good ? g.bad : g.good}
                    />
                  </button>
                );
              })}
            </div>
          ) : pulse || timer ? (
            <button
              className="pulse"
              style={{
                transform: `scale(${pulse ? 0.65 + pos * 0.45 : 1})`,
                borderColor: pulse && pos > 0.83 ? "#2ed191" : "#ae91fa",
              }}
              onClick={() =>
                check(pulse ? pos > 0.83 : Math.abs(time - target) <= 0.35)
              }
            >
              {timer ? time.toFixed(2) : <Icon s={g.good} />}
            </button>
          ) : (
            <div className="choices">
              {(seed > 0.5 ? choices.reverse() : choices).map((s, i) => (
                <button
                  key={i}
                  disabled={!!hint || (seq && show)}
                  onClick={() => {
                    if (seq) {
                      if (answer[open.length] !== s) return check(false);
                      setOpen([...open, symbols.indexOf(s)]);
                      if (open.length + 1 === line.length) check(true);
                    } else check(s === correct);
                  }}
                >
                  <Icon s={s} />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
export function PlayGame({
  g,
  record,
  onFinish,
}: {
  g: Game;
  record: number;
  onFinish: (score: number) => void;
}) {
  const [playing, setPlaying] = useState(false),
    [result, setResult] = useState<number | null>(null);
  const end = useCallback(
    (n: number) => {
      setResult(n);
      setPlaying(false);
      onFinish(n);
    },
    [onFinish],
  );
  return (
    <div className="game">
      <h2>{g.title}</h2>
      {playing ? (
        <>
          {g.hero ? <Arcade g={g} end={end} /> : <Board g={g} end={end} />}
          <p>{g.rule}</p>
        </>
      ) : (
        <>
          {result === null ? (
            <>
              <img className="cover" src={g.img} alt="" />
              <p>{g.rule}</p>
              {g.hero && (
                <small>35 секунд · 3 жизни · мышь, касание или стрелки</small>
              )}
            </>
          ) : (
            <>
              <Star size={60} fill="#ffcd45" color="#f6a32d" />
              <h2>Результат: {result}</h2>
              <p>{g.fact}</p>
            </>
          )}
          <p>Личный рекорд: {record}</p>
          <button className="primary" onClick={() => setPlaying(true)}>
            <Play size={18} fill="currentColor" />
            {result === null ? "Начать игру" : "Ещё раз"}
          </button>
        </>
      )}
    </div>
  );
}
