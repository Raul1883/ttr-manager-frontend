import {
  ReactGridLayout,
  useContainerWidth,
  type Layout,
} from "react-grid-layout";

import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

import type { Section } from "../types/CharacterSheet";

import SectionRender from "./SectionRender";

const colsCount = 16;
const rowHeight = 15;

export default function CharacterGrid({
  schema,
  systemId,
  layout,
  setLayout,
  locked,
}: {
  schema: Section[];
  systemId?: string;
  layout: Layout;
  setLayout: (layout: Layout) => void;
  locked: boolean;
}) {
  const { width, containerRef } = useContainerWidth();

  const onLayoutChange = (newLayout: Layout) => {
    setLayout(newLayout);
    localStorage.setItem(
      `character-layout-${systemId}`,
      JSON.stringify(newLayout),
    );
  };

  return (
    <div ref={containerRef}>
      <ReactGridLayout
        width={width}
        layout={layout}
        gridConfig={{ cols: colsCount, rowHeight: rowHeight, margin: [12, 12] }}
        dragConfig={{ handle: ".dragable", enabled: !locked }}
        resizeConfig={{ enabled: !locked }}
        onLayoutChange={systemId ? onLayoutChange : undefined}
        onDragStop={systemId ? undefined : setLayout}
        onResizeStop={systemId ? undefined : setLayout}
      >
        {schema.map((x) => (
          <div key={x.key ?? x.title} style={{ overflow: "hidden" }}>
            <SectionRender section={x} preview={!systemId} />
          </div>
        ))}
      </ReactGridLayout>
    </div>
  );
}
