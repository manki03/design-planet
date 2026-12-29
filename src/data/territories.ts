export type Block = {
  heading: string;
  text?: string;
  images?: string[];
  stats?: Record<string, string>;
};
export type Territory = {
  id: string;
  title: string;
  shortDescription: string;
  position: number[];
  color: string;
  blocks: Block[];
};
function area(
  id: string,
  title: string,
  shortDescription: string,
  position: number[],
  color: string,
  ...sections: string[]
): Territory {
  return {
    id,
    title,
    shortDescription,
    position,
    color,
    blocks: sections.map((heading) => ({ heading })),
  };
}
const territoriesData = [
  area(
    "city",
    "Мобилка",
    "Проекты мобильного приложения",
    [-0.48, 0.36, 0.78],
    "#537fff",
    "Пользовательские сценарии",
    "Экраны до и после",
    "Результаты",
  ),
  area(
    "port",
    "Устойчивое здоровье",
    "Устойчивое здоровье 2.0",
    [0.63, 0.19, 0.76],
    "#ff6847",
    "Задачи направления",
    "Проектные решения",
    "Результаты",
  ),
  area(
    "home",
    "LIFE",
    "Личные события и достижения",
    [-0.15, -0.56, 0.81],
    "#ff9b24",
    "Моменты года",
    "Фотоальбом",
  ),
  area(
    "lab",
    "AI LAB",
    "Нейросети, инструменты и прототипирование",
    [-0.81, -0.24, -0.54],
    "#9958ff",
    "Эксперименты",
    "Прототипы",
    "Выводы",
  ),
  area(
    "peak",
    "DESIGN EVOLUTION",
    "Как менялся подход к дизайну",
    [0.01, 0.71, -0.7],
    "#159871",
    "Профессиональный рост",
    "Изменения в процессе",
  ),
  area(
    "award",
    "Премия устойчивое здоровье",
    "Дизайн сайта премии",
    [0.62, -0.52, -0.59],
    "#dc5997",
    "Концепция сайта",
    "Галерея страниц",
    "Результаты",
  ),
];

const menuOrder = ["city", "port", "award", "lab", "home", "peak"];
export const territories = menuOrder.map((id) =>
  territoriesData.find((territory) => territory.id === id)!,
);
