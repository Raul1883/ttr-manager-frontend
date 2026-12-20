import { useState } from "react";
import type { CSSProperties } from "react";
import { Card, Button, Modal, Flex, Typography, Popover, theme } from "antd";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ProductItems } from "./ProductItems";
import type { BuildingData, Product } from "./types";

const { Text } = Typography;

const levelToBills = [1, 3, 5, 7, 9];

interface BuildingCardProps {
  data: BuildingData;
  onProductsSaved?: (products: Product[]) => void;
}

export default function BuildingCard({
  data,
  onProductsSaved,
}: BuildingCardProps) {
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);
  const [isProductsModalOpen, setIsProductsModalOpen] =
    useState<boolean>(false);
  const { token } = theme.useToken();

  // SVG из PocketBase имеют свою заливку, поэтому красим их через маску:
  // фон элемента обрезается по контуру иконки и принимает цвет текста темы.
  const iconStyle: CSSProperties | undefined = data.img
    ? {
        backgroundColor: token.colorText,
        maskImage: `url("${data.img}")`,
        WebkitMaskImage: `url("${data.img}")`,
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskSize: "contain",
        WebkitMaskSize: "contain",
      }
    : undefined;

  return (
    <>
      <Card
        className="w-70 pb-2"
        cover={
          data.img ? (
            <div className="flex h-40 items-center justify-center p-2">
              <div
                role="img"
                aria-label={data.name}
                className="h-full w-full"
                style={iconStyle}
              />
            </div>
          ) : undefined
        }
        title={data.name}
        extra={
          <Popover
            content={
              <Typography.Text>
                Купчих для улучшения: {levelToBills[data.level] ?? 0}
              </Typography.Text>
            }
            trigger="hover"
            placement="bottomLeft"
          >
            lvl {data.level}
          </Popover>
        }
        actions={
          data.products
            ? [
                <Button onClick={() => setIsDetailsModalOpen(true)}>
                  Подробнее
                </Button>,
                <Button onClick={() => setIsProductsModalOpen(true)}>
                  Товары
                </Button>,
              ]
            : [
                <Button onClick={() => setIsDetailsModalOpen(true)}>
                  Подробнее
                </Button>,
              ]
        }
      />

      {/* Модалка с описанием здания */}
      <Modal
        title={data.name}
        open={isDetailsModalOpen}
        onCancel={() => setIsDetailsModalOpen(false)}
        footer={null}
        width="60%"
        centered
      >
        <Flex
          vertical
          gap="small"
          className="max-h-[70vh] overflow-y-auto pt-2"
        >
          <Text type="secondary">
            Купчих для улучшения: {levelToBills[data.level] ?? 0}
          </Text>
          <div className="markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {data.description}
            </ReactMarkdown>
          </div>
        </Flex>
      </Modal>

      {/* Модалка со списком товаров */}
      <Modal
        title={`Товары: ${data.name}`}
        open={isProductsModalOpen}
        onCancel={() => setIsProductsModalOpen(false)}
        footer={null}
        width="50%"
        centered
      >
        <ProductItems data={data} onProductsSaved={onProductsSaved} />
      </Modal>
    </>
  );
}
