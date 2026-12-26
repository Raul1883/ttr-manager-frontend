import type { FormInstance } from "antd";
import type { Layout } from "react-grid-layout";

type BaseField = {
  key?: string;
  label: string;
  ui?: "row" | "column" | "compact";
  array_col?: number; // Кол-во колонок, которое занимает элемент в массиве (12 - полная ширина)
};

type HeaderField = BaseField & {
  type: "header";
};

export type NumberField = BaseField & {
  type: "number";
  defaultValue?: number;
};

export type MinMaxField = BaseField & {
  type: "minmax";
  defaultValue?: number;
};

export type LongNumberField = BaseField & {
  // long_number — читаемая запись из заметок по Зову Ктулху
  type: "longnumber" | "long_number";
  defaultValue?: number;
};

// Значение, 1/2 и 1/5 от него (характеристики и навыки Зова Ктулху).
// Две последние цифры вычисляются рендером и в данные не сохраняются.
export type ThreeNumberField = BaseField & {
  type: "threenumber" | "3_number";
  checkbox?: boolean;
  defaultValue?: { value?: number; checked?: boolean };
};

export type TextField = BaseField & {
  type: "text";
  defaultValue?: string;
};

export type TextareaField = BaseField & {
  type: "textarea";
  defaultValue?: string;
};

export type SelectField = BaseField & {
  type: "select";
  options: string[];
  defaultValue?: string;
};

export type CheckboxField = BaseField & {
  type: "checkbox";
  defaultValue?: boolean;
};

export type ArrayField = BaseField & {
  type: "array";
  itemSchema: Field[];
  defaultValue?: unknown[];
  // Компактный вид для специализаций: строка добавления вместо большой таблицы
  compact?: boolean;
};

export type Field =
  | NumberField
  | TextField
  | TextareaField
  | SelectField
  | CheckboxField
  | ArrayField
  | MinMaxField
  | LongNumberField
  | ThreeNumberField
  | HeaderField;

export type Section = {
  key?: string;
  title: string;
  fields: Field[];
  layout?: "unbound" | "compact" | "list";
  columns?: number;
};

export interface ListSchema {
  id?: string;
  name: string;
  schema: {
    sections: Section[];
    layout?: Layout;
  };
}

export interface SectionProps {
  section: Section;
  form: FormInstance;
}
