import { useRef, useState } from "react";
import { award } from "../data/award";
import shared from "./mobile.module.scss";
import s from "./award.module.scss";
type Item = { src: string; label: string; alt: string; live?: boolean };
function Showcase({ items }: { items: Item[] }) {
  const [index, set] = useState(0);
  const [zoom, magnify] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const item = items[index];
  function select(n: number) {
    set((n + items.length) % items.length);
    magnify(false);
    viewport.current?.scrollTo(0, 0);
    dialog.current?.scrollTo(0, 0);
  }
  return (
    <>
      <div className={s.options}>
        {items.map((entry, i) => (
          <button
            key={entry.src}
            aria-pressed={i === index}
            onClick={() => select(i)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div ref={viewport} className={s.preview}>
        <button
          aria-label={"Увеличить — " + item.label}
          onClick={() => {
            magnify(false);
            dialog.current?.showModal();
            dialog.current?.scrollTo(0, 0);
          }}
        >
          <img key={item.src} src={item.src} alt={item.alt} />
        </button>
      </div>
      {item.live && <div className={s.source}>awards.sogaz.ru</div>}
      <dialog
        aria-label="Просмотр макета"
        className={s.viewer}
        ref={dialog}
        onCancel={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") select(index + 1);
          if (e.key === "ArrowLeft") select(index - 1);
        }}
      >
        <div className={s.bar}>
          <button aria-label="Назад" onClick={() => select(index - 1)}>
            ←
          </button>
          {index + 1} / {items.length}
          <button aria-label="Вперёд" onClick={() => select(index + 1)}>
            →
          </button>
          <button
            aria-label="Закрыть просмотр"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </div>
        <button
          className={zoom ? s.zoom : s.fit}
          aria-label={zoom ? "Уменьшить" : "Увеличить ещё"}
          onClick={() => magnify(!zoom)}
        >
          <img src={item.src} alt={item.alt} />
        </button>
      </dialog>
    </>
  );
}
export function AwardStories() {
  return (
    <div className={shared.stories}>
      <small>DESIGN PLANET　/　2026</small>
      <h1>{award.title}</h1>
      <p>{award.intro}</p>
      {award.stories.map((story, i) => (
        <section key={story.title}>
          <small>НАПРАВЛЕНИЕ　0{i + 1} / 02</small>
          <h2>{story.title}</h2>
          <p>{story.text}</p>
          <Showcase items={story.items} />
        </section>
      ))}
      <a
        className={s.link}
        href={award.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        Сайт премии <strong>awards.sogaz.ru ↗</strong>
      </a>
    </div>
  );
}
