import { useState } from "react";
import { Button, Pagination, Space, Tag, Typography, theme } from "antd";
import type { PartyStats } from "./partyStats";

const pageSize = 10;

interface PartyRankingProps {
  groups: PartyStats[];
  emptyText: string;
  onSelectHero: (name: string) => void;
}

export default function PartyRanking({
  groups,
  emptyText,
  onSelectHero,
}: PartyRankingProps) {
  const { token } = theme.useToken();
  const [page, setPage] = useState(1);
  const current = Math.min(page, Math.ceil(groups.length / pageSize));
  const start = (current - 1) * pageSize;

  if (!groups.length) {
    return <Typography.Text type="secondary">{emptyText}</Typography.Text>;
  }

  return (
    <>
      {groups.slice(start, start + pageSize).map(({ members, total, outcomes }) => (
        <div
          key={JSON.stringify(members)}
          className="flex flex-wrap items-center justify-between gap-2 py-2"
          style={{ borderBottom: `1px solid ${token.colorBorderSecondary}` }}
        >
          <Space wrap size={8}>
            {members.map((name) => (
              <Button
                key={name}
                size="small"
                onClick={() => onSelectHero(name)}
                style={{ height: "auto", whiteSpace: "normal" }}
              >
                {name}
              </Button>
            ))}
          </Space>
          <Space wrap size={4}>
            <Typography.Text strong>Всего: {total}</Typography.Text>
            <Tag color="success">Успех: {outcomes.Успех}</Tag>
            <Tag color="warning">Осложнения: {outcomes.Осложнения}</Tag>
            <Tag color="red">Провал: {outcomes.Провал}</Tag>
          </Space>
        </div>
      ))}
      {groups.length > pageSize && (
        <Pagination
          className="mt-3"
          size="small"
          current={current}
          total={groups.length}
          pageSize={pageSize}
          showSizeChanger={false}
          onChange={setPage}
        />
      )}
    </>
  );
}
