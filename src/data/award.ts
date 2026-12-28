import hero from "../assets/award/hero.png";
import landing from "../assets/award/landing.png";
import experts from "../assets/award/experts.png";
import start from "../assets/award/start.png";
import success from "../assets/award/success.png";

export const award = {
  title: "Премия УЗЕ",
  intro:
    "Спроектировал сайт премии — от лендинга для будущих участников до формы подачи заявки.",
  url: "https://awards.sogaz.ru/",
  stories: [
    {
      title: "Лендинг премии",
      text: "На главной странице собрал условия участия, этапы премии и номинации. В основе визуальной концепции — звёздное небо и светящийся знак СОГАЗа.",
      items: [
        {
          src: hero,
          label: "Главный экран",
          alt: "Главный экран опубликованного сайта премии",
          live: true,
        },
        {
          src: landing,
          label: "Весь лендинг",
          alt: "Полный макет лендинга в период приёма заявок",
        },
        {
          src: experts,
          label: "Экспертный совет",
          alt: "Экспертный совет на сайте премии",
          live: true,
        },
      ],
    },
    {
      title: "Форма подачи заявки",
      text: "Разделил форму на группы полей. Сначала участник указывает данные компании и контактного лица. Затем добавляет описание проекта, презентацию для экспертов и материалы для публикации.",
      items: [
        {
          src: start,
          label: "Компания и заявитель",
          alt: "Подготовка материалов, данные компании и заявителя",
        },
        {
          src: success,
          label: "Заявка отправлена",
          alt: "Подтверждение отправки заявки на рассмотрение",
        },
      ],
    },
  ],
};
