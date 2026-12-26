import type { Field, ListSchema, Section } from "../../characters/types/CharacterSheet";

function withFieldKeys(fields: Field[]): Field[] {
  return fields.map((field) => {
    const key = field.key ?? field.label;
    if (field.type === "array") {
      return { ...field, key, itemSchema: withFieldKeys(field.itemSchema) };
    }
    return { ...field, key };
  });
}

export function withKeys({ id, name, schema }: ListSchema): ListSchema {
  return {
    id,
    name,
    schema: {
      ...schema,
      sections: schema.sections.map((section) => ({
        ...section,
        key: section.key ?? section.title,
        fields: withFieldKeys(section.fields),
      })),
    },
  };
}

export function duplicateKeyPaths({ schema }: ListSchema): string[] {
  const duplicates = new Set<string>();

  function check(items: (Field | Section)[], path: string) {
    const seen = new Map<string, string>();
    items.forEach((item, index) => {
      const location = `${path}/${index}`;
      const property = item.key !== undefined ? "key" : "title" in item ? "title" : "label";
      const key = item.key ?? ("title" in item ? item.title : item.label);
      const current = `${location}/${property}`;
      const previous = seen.get(key);
      if (previous) {
        duplicates.add(previous);
        duplicates.add(current);
      }
      seen.set(key, current);
      if ("fields" in item) check(item.fields, `${location}/fields`);
      if ("itemSchema" in item) check(item.itemSchema, `${location}/itemSchema`);
    });
  }

  check(schema.sections, "/schema/sections");
  return [...duplicates];
}
