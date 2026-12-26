import type { Layout } from "react-grid-layout";
import type { Section } from "../../characters/types/CharacterSheet";

export function nextKey(items: { key?: string }[], prefix: string) {
  let index = 1;
  while (items.some((item) => item.key === prefix + index)) index++;
  return prefix + index;
}

export function requiredHeight(section: Section) {
  const rows = Math.ceil(section.fields.length / (section.columns || 1));
  return Math.max(9, 4 + rows * 3);
}

export function sectionLayout(sections: Section[], layout: Layout = []): Layout {
  let bottom = layout.reduce((max, item) => Math.max(max, item.y + item.h), 0);
  return sections.map((section) => {
    const i = section.key ?? section.title;
    const existing = layout.find((item) => item.i === i);
    if (existing) return existing;
    const h = requiredHeight(section);
    const item = { i, x: 0, y: bottom, w: 8, h };
    bottom += h;
    return item;
  });
}
