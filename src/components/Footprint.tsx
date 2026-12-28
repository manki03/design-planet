import { useState } from "react";
import archive from "../data/footprint.json";
import s from "./footprint.module.scss";
type Series = Record<string, number | null>;
type Data = {
  source: string;
  through: string;
  messages: Series | null;
  tokens: Series | null;
};
const dates = Array.from(
  { length: 365 },
  (_, i) => new Date(Date.UTC(2026, 0, i + 1)),
);
const fmt = (d: Date, year = false) =>
  d.toLocaleDateString("ru-RU", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: year ? "numeric" : undefined,
  });
const number = (n: number) =>
  n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
const levels = [
  "Нет активности",
  "Низкая активность",
  "Средняя активность",
  "Высокая активность",
  "Максимальная активность",
];
function unit(n: number, tokens: boolean) {
  const i =
    n % 100 >= 11 && n % 100 <= 14
      ? 2
      : n % 10 === 1
        ? 0
        : n % 10 >= 2 && n % 10 <= 4
          ? 1
          : 2;
  return (
    tokens
      ? ["токен", "токена", "токенов"]
      : ["сообщение", "сообщения", "сообщений"]
  )[i];
}
function calculate(data: Data) {
  const read = (series: Series | null) =>
    dates.map((d) => {
      const key = d.toISOString().slice(0, 10),
        v = series?.[key];
      return data.source === "chatgpt" &&
        key <= data.through &&
        typeof v === "number" &&
        Number.isSafeInteger(v) &&
        v >= 0
        ? v
        : null;
    });
  const exact = read(data.tokens),
    tokens = exact.some((n) => n !== null);
  const values = tokens ? exact : read(data.messages);
  const active = values
    .filter((v): v is number => v !== null && v > 0)
    .sort((a, b) => a - b);
  const total = active.reduce((a, b) => a + b, 0),
    peak = values.indexOf(active[active.length - 1]);
  const limits = [0.25, 0.5, 0.75].map(
    (q) => active[Math.floor((active.length - 1) * q)],
  );
  const days = values.map((v, i) => {
    const level =
      v === null
        ? -1
        : v === 0
          ? 0
          : v === active[active.length - 1]
            ? 4
            : 1 + limits.filter((n) => v > n).length;
    const lines = [
      fmt(dates[i], true),
      ...(v === null
        ? ["Нет данных"]
        : [number(v) + " " + unit(v, tokens), levels[level]]),
    ];
    return { level, lines };
  });
  return {
    tokens,
    total,
    peak,
    days,
    count: active.length,
    connected: values.some((n) => n !== null),
  };
}
const stats = calculate(archive);
export function Footprint() {
  const [tip, show] = useState<{ i: number; x: number; y: number } | null>(
    null,
  );
  const { tokens, total, peak, days, count, connected } = stats;
  const reveal = (el: HTMLElement, i: number) => {
    const rect = el.getBoundingClientRect(),
      box = el.closest("section")!.getBoundingClientRect();
    show({
      i,
      x: Math.max(
        108,
        Math.min(box.width - 108, rect.left - box.left + rect.width / 2),
      ),
      y: rect.top - box.top - 8,
    });
  };
  return (
    <section
      className={s.card}
      onKeyDown={(e) => {
        if (e.key === "Escape" && tip) {
          e.preventDefault();
          show(null);
        }
      }}
    >
      <small>CHATGPT FOOTPRINT</small>
      <h2>Мой цифровой след за 2026 год</h2>
      {connected ? (
        <>
          <div className={s.total}>
            {number(total)} <em>{unit(total, tokens)}</em>
          </div>
          <div>
            {tokens
              ? "Использовано токенов ChatGPT"
              : "Активность в ChatGPT · мои сообщения"}
          </div>
        </>
      ) : (
        <p>Статистика пока не подключена</p>
      )}
      <div className={s.scroll} onScroll={() => show(null)}>
        <div
          className={s.grid}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") show(null);
          }}
        >
          {dates.map(
            (d, i) =>
              d.getUTCDate() === 1 && (
                <label
                  key={i}
                  style={{
                    gridColumn: Math.floor((i + 3) / 7) + 1,
                    gridRow: 1,
                  }}
                >
                  {
                    "Янв Фев Мар Апр Май Июн Июл Авг Сен Окт Ноя Дек".split(
                      " ",
                    )[d.getUTCMonth()]
                  }
                </label>
              ),
          )}
          {days.map(({ level, lines }, i) => (
            <button
              key={i}
              data-level={level}
              aria-label={lines.join(", ")}
              tabIndex={tip ? (tip.i === i ? 0 : -1) : i === 0 ? 0 : -1}
              style={{
                gridColumn: Math.floor((i + 3) / 7) + 1,
                gridRow: ((i + 3) % 7) + 2,
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") reveal(e.currentTarget, i);
              }}
              onClick={(e) => reveal(e.currentTarget, i)}
              onFocus={(e) => reveal(e.currentTarget, i)}
              onBlur={() => show(null)}
              onKeyDown={(e) => {
                const delta: Record<string, number> = {
                  ArrowLeft: -7,
                  ArrowRight: 7,
                  ArrowUp: -1,
                  ArrowDown: 1,
                };
                if (delta[e.key]) {
                  e.preventDefault();
                  e.currentTarget.parentElement
                    ?.querySelectorAll("button")
                    [i + delta[e.key]]?.focus();
                }
              }}
            />
          ))}
        </div>
      </div>
      {tip && (
        <div
          role="tooltip"
          className={s.tip}
          style={{ left: tip.x, top: tip.y }}
        >
          {days[tip.i].lines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      )}
      <div className={s.legend}>
        Меньше{" "}
        {[0, 1, 2, 3, 4].map((v) => (
          <i key={v} data-level={v} />
        ))}{" "}
        Больше
      </div>
      {connected && (
        <>
          <dl>
            {[
              ["Активных дней", count],
              ["Пик активности", peak < 0 ? "—" : fmt(dates[peak])],
              [
                "В среднем за активный день",
                count ? number(total / count) : "—",
              ],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <footer>
            По {fmt(new Date(archive.through))} · МСК.{" "}
            {tokens ? "" : "Только сохранённые чаты из экспорта. "}Контур — нет
            данных.
          </footer>
        </>
      )}
    </section>
  );
}
