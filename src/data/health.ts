import display from "../assets/health/display.jpg";
import visitors from "../assets/health/visitors.jpg";
import catalog from "../assets/health/event6.png";
import upcoming from "../assets/health/event7.png";
import memos from "../assets/health/event8.png";
export const health = {
  title: "Устойчивое здоровье",
  intro:
    "В проекте «Устойчивое здоровье 2.0» я спроектировал раздел «События» и адаптировал интерфейс для демонстрации на Премии устойчивого здоровья.",
  stories: [
    {
      layout: "events",
      title: "Новый раздел «События»",
      text: "Спроектировал каталог предстоящих и прошедших событий. В нём можно найти мероприятие по названию, периоду или теме. В карточке собраны описание, информация о спикере и дополнительные материалы.",
      images: [
        { src: catalog, alt: "Каталог событий с поиском и фильтрами" },
        { src: upcoming, alt: "Карточка предстоящего вебинара" },
        { src: memos, alt: "Сезонные памятки в разделе «События»" },
      ],
    },
    {
      layout: "photos",
      title: "Адаптация для Премии устойчивого здоровья",
      text: "Подготовил адаптивную версию интерфейса для вертикального экрана. На площадке премии посетители могли сами поработать с интерфейсом на стенде.",
      images: [
        { src: display, alt: "Стенд с интерфейсом «Устойчивого здоровья»" },
        { src: visitors, alt: "Посетители премии у интерактивного экрана" },
      ],
    },
  ],
} as const;
