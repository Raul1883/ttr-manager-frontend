import { Button, Checkbox, Collapse, Input, InputNumber, Popconfirm, Select, theme } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import type { ArrayField, Field } from "../../characters/types/CharacterSheet";

import { nextKey } from "./visualSchema";

const types: Record<Field["type"], string> = {
  text: "Текст",
  textarea: "Многострочный текст",
  number: "Число",
  longnumber: "Длинное число",
  long_number: "Длинное число",
  minmax: "Минимум и максимум",
  threenumber: "Значение, ½ и ⅕",
  "3_number": "Значение, ½ и ⅕",
  checkbox: "Флажок",
  select: "Список выбора",
  header: "Заголовок",
  array: "Таблица",
};

function changeType(field: Field, type: Field["type"]): Field {
  const { key, label, array_col, ui } = field;
  const base = { key, label, array_col, ui };
  if (type === "array") return { ...base, type, itemSchema: [{ type: "text", key: "column_1", label: "Название" }] };
  if (type === "select") return { ...base, type, options: ["Вариант 1", "Вариант 2"] };
  return { ...base, type };
}

export default function FieldSettings({ field, onChange, column = false }: {
  field: Field;
  onChange: (field: Field) => void;
  column?: boolean;
}) {
  const { token } = theme.useToken();
  const options = Object.entries(types)
    .filter(([type]) => type !== "3_number" && type !== "long_number")
    .filter(([type]) => !column || !["header", "array", "minmax"].includes(type))
    .map(([value, label]) => ({ value, label }));

  return (
    <div className="flex flex-col gap-3">
      <label>Подпись
        <Input autoFocus={!column} value={field.label} onChange={(event) => onChange({ ...field, label: event.target.value })} />
      </label>
      <label>Тип
        <Select className="w-full" options={options}
          value={field.type === "3_number" ? "threenumber" : field.type === "long_number" ? "longnumber" : field.type}
          onChange={(type) => onChange(changeType(field, type))} />
      </label>
      {field.type === "select" && (
        <label>Варианты по одному на строку
          <Input.TextArea autoSize={{ minRows: 3, maxRows: 8 }} value={field.options.join("\n")}
            onBlur={() => onChange({ ...field, options: field.options.map((option) => option.trim()).filter(Boolean) })}
            onChange={(event) => onChange({ ...field, options: event.target.value.split("\n") })} />
        </label>
      )}
      {(field.type === "threenumber" || field.type === "3_number") && (
        <Checkbox checked={field.checkbox} onChange={(event) => onChange({ ...field, checkbox: event.target.checked })}>
          Флажок перед значением
        </Checkbox>
      )}
      {column && <label>Ширина в долях из 24
        <InputNumber min={1} max={24} precision={0} className="w-full" value={field.array_col ?? 1}
          onChange={(value) => onChange({ ...field, array_col: value ?? 1 })} />
      </label>}
      <span className="text-xs break-all" style={{ color: token.colorTextSecondary }}>Ключ · {field.key}</span>
      {field.type === "array" && <Columns field={field} onChange={onChange} />}
    </div>
  );
}

function Columns({ field, onChange }: { field: ArrayField; onChange: (field: Field) => void }) {
  const columns = field.itemSchema;
  const hasName = columns.some((column) => column.type === "text");
  const hasValue = columns.some((column) => column.type === "threenumber" || column.type === "3_number");

  function addColumn() {
    onChange({ ...field, itemSchema: [...columns, { type: "text", key: nextKey(columns, "column_"), label: "Новая колонка" }] });
  }

  return (
    <>
      <Checkbox checked={field.compact} onChange={(event) => {
        const compact = event.target.checked;
        const itemSchema = [...columns];
        if (compact && !hasName) itemSchema.push({ type: "text", label: "Название", key: nextKey(itemSchema, "column_") });
        if (compact && !hasValue) itemSchema.push({ type: "threenumber", label: "Значение", key: nextKey(itemSchema, "column_") });
        onChange({ ...field, compact, itemSchema });
      }}>Компактные специализации</Checkbox>
      {field.compact && <span className="text-xs">В строке показываются первое текстовое поле и первое значение с ½ и ⅕.</span>}
      <Collapse size="small" items={columns.map((item) => ({
        key: item.key!,
        label: item.label || "Без подписи",
        children: (
          <div className="flex flex-col gap-3">
            <FieldSettings field={item} column onChange={(next) => onChange({
              ...field, itemSchema: columns.map((column) => column === item ? next : column),
            })} />
            <Popconfirm title="Удалить колонку?" okText="Удалить" cancelText="Отмена"
              onConfirm={() => onChange({ ...field, itemSchema: columns.filter((column) => column !== item) })}>
              <Button danger icon={<DeleteOutlined />}>Удалить колонку</Button>
            </Popconfirm>
          </div>
        ),
      }))} />
      <Button icon={<PlusOutlined />} onClick={addColumn}>Добавить колонку</Button>
    </>
  );
}
