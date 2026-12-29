import { Lab, Recap } from "../components/Year";
import { AwardStories } from "../components/AwardStories";
import { HealthStories } from "../components/HealthStories";
import { MobileStories } from "../components/MobileStories";
import { LifeStories } from "../components/LifeStories";
import { Confetti } from "../components/Confetti";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/800.css";
import { territories, type Territory } from "../data/territories";
import s from "./style.module.scss";
import evolutionImage from "../assets/design-evolution.png";
const route = ["city", "award", "lab"].map((id) =>
  territories.findIndex((t) => t.id === id),
);
const recap = territories.length;
type Select = (i: number) => void;
function TerritoryLabel({ item }: { item: Territory }) {
  return (
    <>
      <i style={{ background: item.color }} />
      {item.title}
    </>
  );
}
function TerritoryHotspot({
  item,
  select,
}: {
  item: Territory;
  select: () => void;
}) {
  return (
    <button hidden className={s.pin} onClick={select}>
      <TerritoryLabel item={item} />
    </button>
  );
}
function ModalContent({ item }: { item: Territory }) {
  if (item.id === "lab") return <Lab />;
  if (item.id === "award") return <AwardStories />;
  if (item.id === "port") return <HealthStories />;
  if (item.id === "city") return <MobileStories />;
  if (item.id === "home") return <LifeStories />;
  if (item.id === "peak") return <DesignEvolution />;
  return (
    <>
      <small>DESIGN PLANET　/　2026</small>
      <h1>{item.title}</h1>
      <p>{item.shortDescription}</p>

      {item.blocks.map((b) => (
        <section key={b.heading}>
          <h3>{b.heading}</h3>
          {b.text ?? (!b.stats && !b.images ? "Материалы готовятся" : null)}
          {b.images?.map((src) => (
            <img key={src} src={src} alt={b.heading} />
          ))}
          {Object.entries(b.stats ?? {}).map(([k, v]) => (
            <p key={k}>
              {k} — {v}
            </p>
          ))}
        </section>
      ))}
    </>
  );
}
function DesignEvolution() {
  return (
    <div className={s.evolution}>
      <small>DESIGN PLANET　/　2026</small>
      <h1>DESIGN EVOLUTION</h1>
      <p>Как менялся подход к дизайну</p>
      <img className={s.evolutionImage} src={evolutionImage} alt="Иллюстрация к разделу Design Evolution" />
      <p>Пока пусто, я не успел.</p>
    </div>
  );
}
function TerritoryModal({
  index,
  open,
  close,
  celebrate,
}: {
  index: number;
  open: Select;
  close: () => void;
  celebrate?: () => void;
}) {
  if (index === recap) return null;
  const step = route.indexOf(index);
  const next = index + 1;
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <article>
        <button aria-label="Закрыть" onClick={close}>
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <path d="M4 4L14 14M14 4L4 14" />
          </svg>
        </button>
        {index === recap ? (
          <Recap />
        ) : (
          <ModalContent item={territories[index]} />
        )}
        {index < recap && (
          <div className={s.actions}>
            <button onClick={() => { if (territories[index]?.id === "peak") celebrate?.(); close(); }}>К планете</button>
            {index < recap - 1 && (
              <button onClick={() => open(next)}>
                {territories[next]?.title} →
              </button>
            )}
          </div>
        )}
      </article>
    </dialog>
  );
}
function UIOverlay({
  open,
  failed,
  seen,
  toggle,
  menu,
}: {
  open: Select;
  failed: boolean;
  seen: Set<number>;
  toggle: () => void;
  menu: boolean;
}) {
  return (
    <>
      <header>
        <div>
          <strong>DESIGN PLANET</strong>
          <span>Год продуктового дизайнера · 2026</span>
        </div>
        <button onClick={toggle} aria-expanded={menu}>
          <b />
          Территории {seen.size}/{territories.length}
        </button>
      </header>
      {menu && (
        <nav>
          {territories.map((t, i) => (
            <button key={t.id} onClick={() => open(i)}>
              <TerritoryLabel item={t} />
              {seen.has(i) && <em aria-label="Просмотрено">✓</em>}
            </button>
          ))}
        </nav>
      )}
      <footer>
        {failed ? (
          "3D недоступно · Откройте раздел через меню"
        ) : (
          <>
            <svg
              width="26"
              height="22"
              viewBox="0 0 26 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M7 6C-4 9 2 16 17 15M19 6C29 9 24 13 17 15l4-4m-4 4 5 2" />
              <circle cx="13" cy="8" r="4" />
            </svg>
            Вращайте планету и выбирайте территорию
          </>
        )}
      </footer>
    </>
  );
}
function App() {
  const [seen, mark] = useState(new Set<number>());
  const [active, set] = useState(-1),
    [menu, show] = useState(false),
    [status, state] = useState("loading");
  const [celebrating, setCelebrating] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    paused = useRef(false);
  paused.current = active >= 0 || menu;
  function open(i: number) {
    show(false);
    if (i < recap) mark((prev) => new Set(prev).add(i));
    set(i);
  }
  function celebrate() {
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 2200);
  }
  useEffect(() => {
    let dispose: (() => void) | undefined;
    const fail = () => {
      state("error");
      show(true);
    };
    const el = canvas.current!;
    el.addEventListener("webglcontextlost", fail);
    import("../components/PlanetScene")
      .then(({ PlanetScene }) => {
        dispose = PlanetScene(
          el,
          Array.from(document.querySelectorAll("." + s.pin)),
          open,
          () => paused.current,
        );
        state("ready");
      })
      .catch(fail);
    window.onkeydown = (e) => {
      if (e.key === "Escape") show(false);
    };
    return () => dispose?.();
  }, []);
  return (
    <main>
      <canvas ref={canvas} onClick={() => show(false)} />
      {status === "loading" && <aside>Загрузка планеты…</aside>}
      {territories.map((t, i) => (
        <TerritoryHotspot key={t.id} item={t} select={() => open(i)} />
      ))}
      <UIOverlay
        open={open}
        seen={seen}
        failed={status === "error"}
        toggle={() => show(!menu)}
        menu={menu}
      />
      {active >= 0 && (
        <TerritoryModal
          key={active}
          index={active}
          open={open}
          close={() => set(-1)}
          celebrate={celebrate}
        />
      )}
      {celebrating && <Confetti />}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
