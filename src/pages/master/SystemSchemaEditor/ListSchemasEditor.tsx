import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useSWR from "swr";
import Ajv from "ajv";
import { Alert, Button, Input, message, Modal, Segmented, theme } from "antd";
import { ArrowLeftOutlined, SaveOutlined } from "@ant-design/icons";
import { getById } from "../../../API/Fetcher";
import { pb } from "../../../API/PocketBase";
import { COLLECTIONS } from "../../../API/collections";
import { useUnsavedChangesWarning } from "../../../hooks/useUnsavedChangesWarning";
import schema from "../../characters/schemas/system-schema.json";
import type { ListSchema } from "../../characters/types/CharacterSheet";
import { withKeys, duplicateKeyPaths } from "./schemaKeys";
import Help from "./Help";
import VisualEditor from "./VisualEditor";
import { sectionLayout } from "./visualSchema";

const validate = new Ajv({ allErrors: true }).compile<ListSchema>(schema);

export default function ListSchemasEditor() {
  const { id } = useParams();
  const { data, error, mutate } = useSWR<ListSchema>([COLLECTIONS.listSchemas, id], ([path, id]) =>
    getById(path, id as string),
  );
  if (error) return "Ошибка";
  if (!data || !id) return "Загрузка";
  return <Editor key={id} initial={{ id, name: data.name, schema: data.schema }} onSave={async (next) => {
    const saved = await pb.collection(COLLECTIONS.listSchemas).update<ListSchema>(id, {
      name: next.name,
      schema: next.schema,
    });
    await mutate(saved, { revalidate: false });
  }} />;
}

function Editor({ initial, onSave }: {
  initial: ListSchema;
  onSave: (next: ListSchema) => Promise<void>;
}) {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const [draft, setDraft] = useState(() =>
    validate(initial) && !duplicateKeyPaths(initial).length ? withKeys(initial) : initial,
  );
  const [mode, setMode] = useState<"Поля" | "Разметка и предпросмотр" | "JSON">(() =>
    !validate(draft) || duplicateKeyPaths(draft).length ? "JSON" : "Поля",
  );
  const [jsonText, setJsonText] = useState(() => JSON.stringify(draft, null, 2));
  const jsonMode = mode === "JSON";
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  useUnsavedChangesWarning();

  function parseJson(): unknown {
    try {
      return JSON.parse(jsonText);
    } catch (error) {
      const location = error instanceof SyntaxError ? error.message.match(/line (\d+) column (\d+)/) : null;
      message.error(location
        ? "Ошибка JSON в строке " + location[1] + ", столбец " + location[2]
        : "Проверьте синтаксис JSON");
    }
  }

  function readDraft() {
    const parsed = jsonMode ? parseJson() : draft;
    if (parsed === undefined) return;
    if (!validate(parsed)) {
      const error = validate.errors?.[0];
      message.error("Ошибка схемы " + (error?.instancePath || "/") + " " + (error?.message ?? ""));
      return;
    }
    const [duplicate] = duplicateKeyPaths(parsed);
    if (duplicate) {
      message.error("Повторяющийся ключ " + duplicate);
      return;
    }
    const next = withKeys({ ...parsed, id: initial.id });
    if (!jsonMode) {
      next.schema.layout = sectionLayout(next.schema.sections, next.schema.layout);
    }
    return next;
  }

  async function save() {
    const next = readDraft();
    if (!next) return;
    if (!next.name.trim() || next.schema.sections.some((section) =>
      !section.title.trim() || section.fields.some((field) =>
        !field.label.trim() || (field.type === "array" && field.itemSchema.some((item) => !item.label.trim())),
      ),
    )) {
      message.error("Заполните названия схемы, секций и полей");
      return;
    }
    setSaving(true);
    try {
      await onSave(next);
      message.success("Сохранено");
    } catch {
      message.error("Не удалось сохранить схему");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-dvh flex-col" style={{ background: token.colorBgLayout }}>
      <header className="flex flex-wrap items-center gap-3 border-b p-3"
        style={{ borderColor: token.colorBorder, background: token.colorBgContainer }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => {
          if (window.confirm("Выйти из редактора? Несохранённые изменения будут потеряны.")) navigate(-1);
        }}>К схемам</Button>
        {jsonMode ? <strong className="flex-1">{draft.name}</strong> : (
          <Input aria-label="Название схемы" placeholder="Название схемы" className="min-w-40 flex-1"
            value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        )}
        <Segmented<typeof mode>
          options={["Поля", "Разметка и предпросмотр", "JSON"]}
          value={mode}
          onChange={(nextMode) => {
            if (nextMode === "JSON") {
              setJsonText(JSON.stringify(draft, null, 2));
            } else if (jsonMode) {
              const next = readDraft();
              if (!next) return;
              setDraft(next);
            }
            setMode(nextMode);
          }}
        />
        {jsonMode && <>
          <Button onClick={() => {
            const parsed = parseJson();
            if (parsed !== undefined) setJsonText(JSON.stringify(parsed, null, 2));
          }}>Форматировать</Button>
          <Button onClick={() => setModalOpen(true)}>Помощь</Button>
        </>}
        <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={save}>Сохранить</Button>
      </header>
      {jsonMode ? (
        <Input.TextArea aria-label="JSON схемы" value={jsonText} spellCheck={false} wrap="off"
          style={{ flex: 1, minHeight: 0, resize: "none", fontFamily: "monospace", tabSize: 2 }}
          onChange={(event) => setJsonText(event.target.value)} />
      ) : (
        <>
          {!draft.name.trim() && <Alert type="warning" title="Укажите название схемы" />}
          <VisualEditor draft={draft} onChange={setDraft} preview={mode === "Разметка и предпросмотр"} />
        </>
      )}
      <Modal open={modalOpen} footer={null} onCancel={() => setModalOpen(false)}>
        <Help />
      </Modal>
    </div>
  );
}
