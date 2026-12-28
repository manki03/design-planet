import { health } from "../data/health";
import shared from "./mobile.module.scss";
import s from "./health.module.scss";
export function HealthStories() {
  return (
    <div className={shared.stories}>
      <small>DESIGN PLANET　/　2026</small>
      <h1 className={s.title}>{health.title}</h1>
      <p>{health.intro}</p>
      {health.stories.map((story, i) => (
        <section key={story.title}>
          <small>НАПРАВЛЕНИЕ　0{i + 1} / 02</small>
          <h2>{story.title}</h2>
          <p>{story.text}</p>
          <div className={s[story.layout]}>
            {story.images.map((image) => (
              <div key={image.src}>
                <img {...image} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
