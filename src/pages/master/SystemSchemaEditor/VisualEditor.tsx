import { useState } from "react";
import { Button, Empty, Form, Input, InputNumber, Popconfirm, Space, theme } from "antd";
import { ArrowDownOutlined, ArrowUpOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import SheetLayout from "../../characters/renderV2/SheetLayout";
import type { Field, ListSchema, Section } from "../../characters/types/CharacterSheet";
import FieldSettings from "./FieldSettings";

import { nextKey, requiredHeight, sectionLayout } from "./visualSchema";

export default function VisualEditor({ draft, onChange, preview }: {
  draft: ListSchema;
  onChange: (draft: ListSchema) => void;
  preview: boolean;
}) {
  const { token } = theme.useToken();
  const { sections } = draft.schema;
  const [sectionKey, setSectionKey] = useState(sections[0]?.key);
  const [fieldKey, setFieldKey] = useState<string>();
  const section = sections.find((item) => item.key === sectionKey);
  const field = section?.fields.find((item) => item.key === fieldKey);
  const layout = sectionLayout(sections, draft.schema.layout);

  function update(next: Section[], positions = layout) {
    onChange({ ...draft, schema: { sections: next, layout: sectionLayout(next, positions) } });
  }

  function select(key?: string, child?: string) {
    setSectionKey(key);
    setFieldKey(child);
  }

  function addSection() {
    const key = nextKey(sections, "section_");
    update([...sections, { key, title: "Новая секция", fields: [] }]);
    select(key);
  }

  function editSection(next: Section) {
    const previous = sections.find((item) => item.key === next.key);
    const growing = previous && requiredHeight(next) > requiredHeight(previous);
    const positions = layout.map((item) => growing && item.i === next.key && requiredHeight(next) > item.h
      ? { ...item, h: requiredHeight(next) }
      : item);
    update(sections.map((item) => item.key === next.key ? next : item), positions);
  }

  function addField(parent: Section) {
    const key = nextKey(parent.fields, "field_");
    const next: Field = { key, label: "Новое поле", type: "text" };
    editSection({ ...parent, fields: [...parent.fields, next] });
    select(parent.key, key);
  }

  function moveField(direction: number) {
    if (!section || !field) return;
    const fields = [...section.fields];
    const index = fields.indexOf(field);
    fields.splice(index, 1);
    fields.splice(index + direction, 0, field);
    editSection({ ...section, fields });
  }

  function removeSelected() {
    if (!section) return;
    if (field) {
      editSection({ ...section, fields: section.fields.filter((item) => item !== field) });
      select(section.key);
    } else {
      const remaining = sections.filter((item) => item !== section);
      update(remaining);
      select(remaining[0]?.key);
    }
  }

  const panel = { background: token.colorBgContainer, borderColor: token.colorBorder };
  const entryStyle = (active: boolean) => ({
    background: active ? token.colorPrimaryBg : undefined,
    color: token.colorText,
    borderLeft: active ? "3px solid " + token.colorPrimary : "3px solid transparent",
  });

  if (preview) {
    return (
      <main className="min-h-0 flex-1 overflow-auto">
        <div className="px-4 pt-3 text-xs" style={{ color: token.colorTextSecondary }}>
          Перетаскивайте секции за ручку и меняйте размер за угол
        </div>
        {sections.length ? (
          <Form className="min-w-[580px] [&_.react-grid-item>.react-resizable-handle]:opacity-100" preserve={false}>
            <SheetLayout schema={sections} layout={layout} locked={false}
              setLayout={(positions) => update(sections, positions)} />
          </Form>
        ) : <Empty className="my-12" description="Добавьте первую секцию во вкладке «Поля»" />}
      </main>
    );
  }

  return (
    <div className="mx-auto grid min-h-0 w-full max-w-5xl flex-1 grid-cols-1 overflow-auto sm:grid-cols-[minmax(240px,2fr)_3fr] sm:overflow-hidden">
      <aside className="border-r p-4 sm:overflow-auto" style={panel}>
        <div className="mb-3 flex items-center justify-between">
          <strong>Структура</strong>
          <Button size="small" icon={<PlusOutlined />} onClick={addSection}>Секция</Button>
        </div>
        {sections.map((item) => (
          <div key={item.key} className="mb-3">
            <div className="flex items-center">
              <button className="min-w-0 flex-1 truncate px-2 py-2 text-left font-semibold"
                style={entryStyle(item === section && !field)}
                onClick={() => select(item.key)}>{item.title || "Без названия"}</button>
              <Button type="text" size="small" title="Добавить поле" aria-label={"Добавить поле в " + item.title}
                icon={<PlusOutlined />} onClick={() => addField(item)} />
            </div>
            {item.fields.map((child) => (
              <button key={child.key} className="block w-full truncate py-1.5 pr-2 pl-5 text-left text-sm"
                style={entryStyle(child === field)} onClick={() => select(item.key, child.key)}>
                {child.label || "Без подписи"}
              </button>
            ))}
            {!item.fields.length && <Button type="link" size="small" onClick={() => addField(item)}>Добавить поле</Button>}
          </div>
        ))}
      </aside>

      <aside className="min-w-0 p-4 sm:overflow-auto sm:p-6" style={panel}>
        {section && <>
          <div className="mb-4 flex items-center justify-between">
            <strong>{field ? "Поле" : "Секция"}</strong>
            <Space size={4}>
              {field && <>
                <Button aria-label="Поднять поле" size="small" icon={<ArrowUpOutlined />}
                  disabled={section.fields[0] === field} onClick={() => moveField(-1)} />
                <Button aria-label="Опустить поле" size="small" icon={<ArrowDownOutlined />}
                  disabled={section.fields.at(-1) === field} onClick={() => moveField(1)} />
              </>}
              <Popconfirm title={field ? "Удалить поле?" : "Удалить секцию со всеми полями?"}
                onConfirm={removeSelected} okText="Удалить" cancelText="Отмена">
                <Button danger size="small" aria-label={field ? "Удалить поле" : "Удалить секцию"} icon={<DeleteOutlined />} />
              </Popconfirm>
            </Space>
          </div>
          {field ? (
            <FieldSettings key={section.key + "/" + field.key} field={field}
              onChange={(next) => editSection({ ...section, fields: section.fields.map((item) => item === field ? next : item) })} />
          ) : (
            <div className="flex flex-col gap-3">
              <label>Название
                <Input autoFocus value={section.title} onChange={(event) => editSection({ ...section, title: event.target.value })} />
              </label>
              <label className="flex flex-col">Колонки
                <InputNumber className="w-full" min={1} max={6} precision={0} value={section.columns ?? 1}
                  onChange={(columns) => editSection({ ...section, columns: columns ?? 1 })} />
              </label>
              <span className="text-xs break-all" style={{ color: token.colorTextSecondary }}>Ключ · {section.key}</span>
              <Button icon={<PlusOutlined />} onClick={() => addField(section)}>Добавить поле</Button>
            </div>
          )}
        </>}
      </aside>
    </div>
  );
}
