import { expect, it } from "vitest";
import type { ListSchema } from "../../characters/types/CharacterSheet";
import { duplicateKeyPaths, withKeys } from "./schemaKeys";

it("фиксирует прежние названия секций, полей и колонок до переименования", () => {
  const sheet: ListSchema = {
    name: "Лист",
    schema: {
      sections: [{
        title: "Вещи",
        fields: [{
          type: "array",
          label: "Инвентарь",
          itemSchema: [{ type: "text", label: "Название" }],
        }],
      }],
    },
  };
  const section = withKeys(sheet).schema.sections[0];
  const field = section.fields[0];
  if (field.type !== "array") throw new Error("Ожидалась таблица");
  section.title = "Снаряжение";
  field.label = "Предметы";
  field.itemSchema[0].label = "Имя";
  expect([section.key, field.key, field.itemSchema[0].key]).toEqual([
    "Вещи", "Инвентарь", "Название",
  ]);
});

it("проверяет ключи внутри секции с учётом полей без явного ключа", () => {
  const field = { type: "text" as const, label: "Имя" };
  const sheet: ListSchema = {
    name: "Лист",
    schema: {
      sections: [
        { title: "А", fields: [field, { ...field, key: "other" }] },
        { title: "Б", fields: [field, { ...field, label: "Название", key: "Имя" }] },
      ],
    },
  };
  expect(duplicateKeyPaths(sheet)).toEqual([
    "/schema/sections/1/fields/0/label",
    "/schema/sections/1/fields/1/key",
  ]);
});
