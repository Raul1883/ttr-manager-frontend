import { Button, Form, Input } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import type {
  ArrayField,
  ThreeNumberField as ThreeNumberFieldType,
} from "../../types/CharacterSheet";
import ThreeNumberField from "./ThreeNumberField";

type Props = {
  field: ArrayField;
  fullName: string;
};

/**
 * Компактный массив для специализаций навыков: подпись с кнопкой «+»
 * и добавленные строки без таблицы и настроек ширины колонок.
 */
export default function SpecializationField({ field, fullName }: Props) {
  const listName = `${fullName}${field.key ?? field.label}`;
  const nameColumn = field.itemSchema.find((item) => item.type === "text");
  const valueColumn = field.itemSchema.find(
    (item) => item.type === "threenumber" || item.type === "3_number",
  );
  const nameKey = nameColumn ? `${listName}-${nameColumn.key ?? nameColumn.label}` : null;
  const valueKey = valueColumn ? `${listName}-${valueColumn.key ?? valueColumn.label}` : null;

  return (
    <div className="mb-1">
      <Form.List name={listName}>
        {(rows, { add, remove }) => (
          <>
            <div className="flex items-center justify-between gap-1">
              <span className="text-sm truncate">{field.label}</span>
              <Button
                type="text"
                size="small"
                icon={<PlusOutlined />}
                title="Добавить специализацию"
                onClick={() => add()}
                className="shrink-0"
              />
            </div>

            {rows.map((row) => (
              <div key={row.key} className="flex items-center gap-1 mt-1">
                {nameColumn && nameKey && (
                  <div className="flex-1 min-w-0">
                    <Form.Item {...row} name={[row.name, nameKey]} noStyle>
                      <Input placeholder="Название" className="w-full" />
                    </Form.Item>
                  </div>
                )}

                {valueColumn && valueKey && (
                  <div className="w-28 shrink-0">
                    <ThreeNumberField
                      name={[row.name, valueKey]}
                      watchPath={[listName, row.name, valueKey]}
                      field={valueColumn as ThreeNumberFieldType}
                    />
                  </div>
                )}

                <Button
                  type="text"
                  size="small"
                  danger
                  onClick={() => remove(row.name)}
                  className="shrink-0 px-1"
                >
                  −
                </Button>
              </div>
            ))}
          </>
        )}
      </Form.List>
    </div>
  );
}
