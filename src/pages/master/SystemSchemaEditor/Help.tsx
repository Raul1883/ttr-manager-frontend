import { Typography } from "antd";
import { useState } from "react";

export default function Help() {
  return (
    <div>
      <div className="space-y-6">
        <div>
          <Typography.Title level={3}>Шпаргалка по JSON-схеме</Typography.Title>

          <Typography.Text>
            Схема состоит из секций (`sections`), а секции — из полей
            (`fields`).
          </Typography.Text>
        </div>

        <section className="space-y-3">
          <h3 className="text-lg font-semibold">Секция</h3>

          <div className="bg-gray-100 rounded-md p-3 font-mono text-xs overflow-x-auto">
            {`{
  "key": "main",
  "title": "Основное",
  "layout": "compact",
  "columns": 2,
  "fields": []
}`}
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-medium">title</span> — название секции
            </div>

            <div>
              <span className="font-medium">fields</span> — список полей
            </div>

            <div>
              <span className="font-medium">layout</span> — тип отображения
            </div>

            <div>
              <span className="font-medium">columns</span> — колонки
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge text="compact = сетка" />
            <Badge text="list = список" />
            <Badge text="unbound = свободно" />
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-semibold">Базовое поле</h3>

          <div className="bg-gray-100 rounded-md p-3 font-mono text-xs overflow-x-auto">
            {`{
  "key": "name",
  "label": "Имя",
  "type": "text"
}`}
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-medium">label</span> — подпись и
              уникальный идентификатор поля
            </div>

            <div>
              <span className="font-medium">key</span> — ключ секции, поля или
              колонки. При переименовании меняйте только title или label.
              Если ключ пропущен, редактор подставит название.
            </div>

            <div>
              <span className="font-medium">type</span> — тип поля
            </div>

            <div>
              <span className="font-medium">defaultValue</span> — значение по
              умолчанию
            </div>

            <div>
              <span className="font-medium">ui</span> — как отображать поле
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-semibold">Типы полей</h3>
          <p>? помечены необязательные параметры</p>

          <div className="grid grid-cols-2 gap-3">
            <FieldCard
              title="text"
              description="Короткий текст"
              example='{
            "type": "text",
            "label": "Имя"
          },'
            />

            <FieldCard
              title="textarea"
              description="Большой текст"
              example='{
            "type": "textarea",
            "label": "Заметки"
          }
          ,'
            />

            <FieldCard
              title="number"
              description="Число"
              example='{"type": "number",
                "label": "ПБ"}'
            />

            <FieldCard
              title="minmax"
              description="Текущее / максимум"
              example='{"type": "minmax",
                "label": "Здоровье"}'
            />

            <FieldCard
              title="longnumber"
              description="Длинное число (деньги, активы)"
              example='{"type": "longnumber",
                 "label": "Наличные"}'
            />

            <FieldCard
              title="threenumber"
              description="Значение, 1/2 и 1/5 от него. Для навыков — checkbox: true"
              example='{"type": "threenumber",
                 "label": "Скрытность",
                 "checkbox": true}'
            />

            <FieldCard title="checkbox" description="Да / нет" />

            <FieldCard
              title="select"
              description="Список вариантов"
              example={`"options": ["человек", "эльф", "гном"]`}
            />

            <FieldCard
              title="header"
              description="Строка в общем потоке"
              example='{"type": "header",
            "ui": "row",
            "label": "НАВЫКИ ИНТЕЛЛЕКТА"}'
            />

            <FieldCard
              title="array"
              description="Список полей. Инвентарь"
              example='
                      {
            "type": "array",
            "label": "Инвентарь",
            "itemSchema": [
              {
                "array_col": 8,
                "type": "text",
                "label": "Название"
              }              
            ]
          }'
            />
          </div>

          <Typography.Paragraph className="text-sm">
            Специализации навыков Зова Ктулху задаются массивом: столбец{" "}
            <Typography.Text code>text</Typography.Text> — редактируемое
            название, столбец <Typography.Text code>threenumber</Typography.Text>{" "}
            — значение с 1/2 и 1/5. Флаг{" "}
            <Typography.Text code>compact: true</Typography.Text> делает такую
            секцию компактной: подпись с кнопкой «+» вместо таблицы. Псевдонимы{" "}
            <Typography.Text code>3_number</Typography.Text> и{" "}
            <Typography.Text code>long_number</Typography.Text> тоже работают.
          </Typography.Paragraph>
        </section>
      </div>
    </div>
  );
}

type BadgeProps = {
  text: string;
};

function Badge({ text }: BadgeProps) {
  return (
    <div className="px-2 py-1 rounded bg-gray-200 text-xs text-gray-700">
      {text}
    </div>
  );
}

type FieldCardProps = {
  title: string;
  description: string;
  example?: string;
};

function FieldCard({ title, description, example }: FieldCardProps) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(example || "");

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      console.error("Ошибка копирования:");
    }
  };

  return (
    <div className="border rounded-md p-3 bg-white">
      <div className="font-mono text-xs text-indigo-600 mb-1">{title}</div>

      <div className="text-sm text-gray-600">{description}</div>
      {example && (
        <button onClick={handleCopy} className="text-xs text-gray-500 mt-2">
          {copied ? "Скопировано!" : example}
        </button>
      )}
    </div>
  );
}
