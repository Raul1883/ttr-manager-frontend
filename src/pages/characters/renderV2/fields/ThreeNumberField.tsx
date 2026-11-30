import { Checkbox, Form, Input, Space } from "antd";
import type { NamePath } from "antd/es/form/interface";
import { calcDerivedValues } from "../../threeNumber";
import type { ThreeNumberField as ThreeNumberFieldType } from "../../types/CharacterSheet";

const inputStyle = {
  padding: 0,
  paddingLeft: 1,
  width: "2em",
  minWidth: "2em",
  textAlign: "center" as const,
};

function childPath(name: NamePath, key: string): NamePath {
  return Array.isArray(name) ? [...name, key] : `${name}.${key}`;
}

type Props = {
  // Путь к самому полю; подполя value/checked добавляются внутри.
  // Внутри Form.List он относительный, поэтому для чтения нужен watchPath.
  name: NamePath;
  watchPath?: NamePath;
  field: ThreeNumberFieldType;
};

/** Значение навыка/характеристики и автоматически вычисляемые 1/2 и 1/5. */
export default function ThreeNumberField({ name, watchPath, field }: Props) {
  const valuePath = childPath(name, "value");
  // useWatch/shouldUpdate внутри Form.List требуют абсолютный путь от корня формы
  const readPath = watchPath ? childPath(watchPath, "value") : valuePath;

  return (
    <Space.Compact style={{ width: "100%" }}>
      {field.checkbox && (
        <Form.Item
          name={childPath(name, "checked")}
          valuePropName="checked"
          initialValue={field.defaultValue?.checked}
          noStyle
        >
          <Checkbox aria-label={field.label} />
        </Form.Item>
      )}

      <Form.Item
        name={valuePath}
        initialValue={field.defaultValue?.value}
        noStyle
      >
        <Input maxLength={2} style={inputStyle} />
      </Form.Item>

      <Form.Item noStyle dependencies={[readPath]}>
        {(form) => {
          const { half, fifth } = calcDerivedValues(
            form.getFieldValue(readPath),
          );
          return (
            <>
              <Input
                value={half}
                readOnly
                style={inputStyle}
                title="1/2 от значения"
              />
              <Input
                value={fifth}
                readOnly
                style={inputStyle}
                title="1/5 от значения"
              />
            </>
          );
        }}
      </Form.Item>
    </Space.Compact>
  );
}
