import shared from "./mobile.module.scss";
import s from "./life.module.scss";
import catKiss from "../assets/life/cat-kiss.png";
import bike from "../assets/life/bike.png";
import china from "../assets/life/china.png";
import dinosaur from "../assets/life/dinosaur.png";
import vietnam from "../assets/life/vietnam.png";
import beach from "../assets/life/beach.png";
import wedding1 from "../assets/life/wedding-1.png";
import wedding2 from "../assets/life/wedding-2.png";
import cats from "../assets/life/cats.png";

const photos = [catKiss, cats, bike, china, vietnam, dinosaur, beach, wedding1, wedding2];

export function LifeStories() {
  return (
    <div className={shared.stories}>
      <small>DESIGN PLANET　/　2026</small>
      <h1>LIFE</h1>
      <p>Личные события и достижения</p>
      <section>
        <h2>Моменты года</h2>
        <p>В начале года у нас появился ещё один кот. Теперь в семье живут кошка Деля и котик Кокос.</p>
        <p>Мы слетали во Вьетнам через Китай, а ещё я женился. Всё лето ездили на работу на велосипедах — и это был настоящий кайф.</p>
      </section>
      <section>
        <h2>Фотоальбом</h2>
        <div className={s.gallery}>{photos.map((src) => <img key={src} src={src} alt="Личный момент 2026 года" />)}</div>
      </section>
    </div>
  );
}
