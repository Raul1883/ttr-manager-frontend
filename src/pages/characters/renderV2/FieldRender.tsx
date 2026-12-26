import { Form, Input, Select, Space, Typography } from "antd";
import type {
  Field,
  LongNumberField,
  ThreeNumberField as ThreeNumberFieldType,
} from "../types/CharacterSheet";
import Checkbox from "antd/es/checkbox/Checkbox";
import { InventoryTableField } from "./fields/ArrayField";
import SpecializationField from "./fields/SpecializationField";
import ThreeNumberField from "./fields/ThreeNumberField";

export default function FieldRender({
  field,
  prefix,
  preview,
}: {
  field: Field;
  prefix: string;
  preview?: boolean;
}) {
  const fullName = `${prefix}.${field.key ?? field.label}`;

  switch (field.type) {
    case "number": {
      return (
        <Form.Item name={fullName} label={field.label}>
          <Input
            maxLength={3}
            style={{
              padding: 0,
              paddingLeft: 1,
              width: "2em",
              minWidth: "2em",
              textAlign: "center",
            }}
          />
        </Form.Item>
      );
    }

    case "longnumber":
    case "long_number":
      return (
        <Form.Item
          name={fullName}
          label={field.label}
          initialValue={(field as LongNumberField).defaultValue}
        >
          <Input maxLength={12} inputMode="numeric" style={{ width: "8em" }} />
        </Form.Item>
      );

    case "threenumber":
    case "3_number":
      return (
        <Form.Item label={field.label} style={{ marginBottom: 0 }}>
          <ThreeNumberField
            name={fullName}
            field={field as ThreeNumberFieldType}
          />
        </Form.Item>
      );

    case "minmax":
      return (
        <Form.Item label={field.label} style={{ marginBottom: 0 }}>
          <Space.Compact style={{ width: "100%" }}>
            <Form.Item name={`${fullName}.min`} noStyle>
              <Input
                maxLength={3}
                style={{
                  padding: 0,
                  paddingLeft: 1,
                  width: "2em",
                  minWidth: "2em",
                  textAlign: "center",
                }}
              />
            </Form.Item>
            <Form.Item name={`${fullName}.max`} noStyle>
              <Input
                maxLength={3}
                style={{
                  padding: 0,
                  paddingLeft: 1,
                  width: "2em",
                  minWidth: "2em",
                  textAlign: "center",
                }}
              />
            </Form.Item>
          </Space.Compact>
        </Form.Item>
      );

    case "header":
      return (
        <Typography.Title level={3} style={{ margin: "10px 0 0 0" }}>
          {field.label}
        </Typography.Title>
      );

    case "text":
      return (
        <div>
          <Form.Item name={fullName} label={field.label}>
            <Input />
          </Form.Item>
        </div>
      );

    case "textarea":
      return (
        <div>
          <Typography.Title level={5}>{field.label}</Typography.Title>

          <Form.Item name={fullName}>
            <Input.TextArea autoSize />
          </Form.Item>
        </div>
      );

    case "select":
      return (
        <Form.Item name={fullName} label={field.label}>
          <Select
            options={field.options.map((x) => ({
              value: `${fullName}-${x}`,
              label: x,
            }))}
          />
        </Form.Item>
      );

    case "checkbox":
      return (
        <Form.Item name={fullName} label={field.label} valuePropName="checked">
          <Checkbox />
        </Form.Item>
      );

    case "array":
      return field.compact ? (
        <SpecializationField field={field} fullName={fullName} />
      ) : (
        <InventoryTableField field={field} fullName={fullName} preview={preview} />
      );

    default:
      return null;
  }
}
