import review from "../assets/review.png";
import policy from "../assets/policy.mp4";
import teaser from "../assets/teaser.png";

import { intro, secret, stories } from "../data/mobile";
import s from "./mobile.module.scss";
const assets = import.meta.glob<string>("../assets/mobile/*.png", {
  eager: true,
  import: "default",
});
const proportions: Record<string, string> = {
  o8: "720/1600",
  l4: "720/1650",
  l1: "720/1600",
  l3: "720/1600",
  p3: "720/1600",
  e2: "720/1600",
  e3: "720/1600",
  p2: "720/1600",
  e1: "720/1600",
  d4: "750/1846",
  p1: "720/1600",
  e4: "720/1600",
  motion: "720/1624",
  e5: "720/1600",
  d1: "750/1846",
  p4: "720/1600",
  d3: "750/2392",
  d2: "750/1846",
  z3: "720/1208",
  o2: "720/1976",
  c1: "720/1600",
  z2: "720/1600",
  z0: "750/1624",
  o1: "720/1600",
  c2: "720/1600",
  c3: "720/1600",
  o0: "720/1600",
  z1: "720/1600",
  z5: "720/1600",
  o4: "720/1600",
  z6: "720/1600",
  o7: "720/1600",
};
const src = (id: string) => assets["../assets/mobile/" + id + ".png"];
function typography(text: string) {
  return text.replace(
    /(^|\s)(в|к|из|на|при|по|и|с|от|до|за|о|об|у|во|для|а|я|не|под|над|без|со|или|что|то|но|как|после|перед|через|весь) /giu,
    "$1$2\u00a0",
  );
}
function PolicyVideo() {
  return (
    <video
      aria-label="Загрузка полиса"
      playsInline
      muted
      loop
      autoPlay={!matchMedia("(prefers-reduced-motion: reduce)").matches}
      disablePictureInPicture
      poster={src("motion")}
      src={policy}
    />
  );
}
function Gallery({ frames }: { frames: (readonly [string, string])[] }) {
  return (
    <>
      <div
        className={s.rail}
        tabIndex={0}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          const track = e.currentTarget,
            x = e.clientX,
            start = track.scrollLeft;
          track.onpointermove = (event) => {
            if (!event.buttons || Math.abs(event.clientX - x) < 5) return;
            track.setPointerCapture(event.pointerId);
            track.style.scrollSnapType = "none";
            track.style.scrollBehavior = "auto";
            track.scrollLeft = start + x - event.clientX;
          };
          track.onlostpointercapture = () => {
            track.style.cssText = "";
            track.onpointermove = null;
          };
        }}
      >
        {frames.map(([key, label]) => (
          <div key={key}>
            {key === "motion" ? (
              <PolicyVideo />
            ) : (
              <img
                style={{ aspectRatio: proportions[key] }}
                loading="lazy"
                decoding="async"
                draggable={false}
                className={key === "z3" ? s.sheet : undefined}
                src={src(key)}
                alt={label}
              />
            )}
          </div>
        ))}
      </div>
    </>
  );
}
export function MobileStories() {
  return (
    <div className={s.stories}>
      <small>DESIGN PLANET　/　2026</small>
      <h1>Мобилка</h1>
      <p>{typography(intro)}</p>
      <select
        className={s.jump}
        aria-label="Перейти к разделу"
        value=""
        onChange={(e) => {
          const section =
            e.currentTarget.parentElement?.querySelectorAll("section")[
              Number(e.target.value)
            ];
          section?.focus({ preventScroll: true });
          section?.scrollIntoView({ block: "start" });
        }}
      >
        <option value="" disabled>
          Перейти к разделу
        </option>
        {[
          ...stories.map(([title]) => title),
          "Дизайн-ревью",
          "Закрытая концепция",
        ].map((name, i) => (
          <option key={name} value={i}>
            {name}
          </option>
        ))}
      </select>
      {stories.map(([title, text, ...frames], i) => (
        <section tabIndex={-1} key={title}>
          {i < 6 && <small>ПРОЕКТ　0{i + 1} / 06</small>}
          <h2>{typography(title)}</h2>
          <p>{typography(text)}</p>
          <Gallery frames={frames} />
        </section>
      ))}
      <section tabIndex={-1} className={s.review}>
        <div>
          <small>ДИЗАЙН-РЕВЬЮ</small>
          <h2>Проверил всё нативное приложение</h2>
          <p>
            {typography(
              "Самостоятельно прошёл все пользовательские сценарии приложения. Зарегистрировал все найденные баги.",
            )}
          </p>
        </div>
        <img
          loading="lazy"
          src={review}
          alt="Доска дизайн-ревью со сценариями и задачами в Figma"
        />
      </section>
      <section tabIndex={-1} className={s.secret}>
        <img loading="lazy" src={teaser} alt="" />
        <small>BEHIND THE SCENES　 /　 ЗАКРЫТАЯ КОНЦЕПЦИЯ</small>
        <h2>А что, если начать с нуля?</h2>
        <p>{typography(secret)}</p>
      </section>
    </div>
  );
}
