import { theme } from "antd";
import type { ThemeConfig } from "antd";
import type { ThemeMode } from "../types/Theme";

const paperBg = "#fcf5e4";
const inkText = "#2e2e2e";

const commonTokens = {
  fontFamily: `'IBM Plex Mono', monospace`,

  colorPrimary: "#979795",
  colorWarning: "#c99635",
  colorError: "#b04a4a",
  colorInfo: "#4a708b",

  borderRadius: 2,
  borderRadiusXS: 1,
  borderRadiusSM: 1,
  borderRadiusLG: 4,
};

const lightTokens = {
  ...commonTokens,
  colorText: inkText,
  colorTextDescription: "#595959",
  colorBgContainer: paperBg,
  colorBgLayout: "#f4f4f4",

  colorBorder: "#d9d9d9",
  colorBorderSecondary: "#e8e8e8",

  controlOutline: "rgba(0, 0, 0, 0.04)",
  colorBgTextHover: "rgba(0, 0, 0, 0.04)",
  colorBgTextActive: "rgba(0, 0, 0, 0.08)",
};

const darkTokens = {
  ...commonTokens,
  colorText: "#e4dcc8",
  colorTextDescription: "rgba(228, 220, 200, 0.65)",
  colorBgContainer: "#26231e",
  colorBgLayout: "#141310",

  colorBorder: "#4a463c",
  colorBorderSecondary: "#38352e",

  controlOutline: "rgba(228, 220, 200, 0.12)",
  colorBgTextHover: "rgba(228, 220, 200, 0.08)",
  colorBgTextActive: "rgba(228, 220, 200, 0.12)",
};

// Тема целиком зависит от режима: у darkAlgorithm свои производные токены,
// поэтому светлые значения нельзя просто смешать с тёмным фоном.
export const getTypewriterTheme = (mode: ThemeMode): ThemeConfig => {
  const isDark = mode === "dark";

  return {
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: isDark ? darkTokens : lightTokens,
    components: {
      Button: {
        // Кнопки делаем более строгими
        borderRadius: 2,
        controlHeight: 34,
        fontFamily: '"iA Writer Mono V", monospace',
      },
      Input: {
        // Поля ввода как на печатной машинке
        borderRadius: 0, // Прямые углы
        colorBgContainer: isDark ? "#1f1c18" : "#ffffff",
      },
      Typography: {
        colorText: isDark ? darkTokens.colorText : inkText,
      },
      Layout: {
        bodyBg: isDark ? darkTokens.colorBgLayout : "#e4dcc8",
        headerBg: isDark ? darkTokens.colorBgContainer : paperBg,
        siderBg: isDark ? darkTokens.colorBgContainer : paperBg,
      },
      Modal: {
        contentBg: isDark ? darkTokens.colorBgContainer : paperBg,
      },
      Select: {
        colorBgContainer: isDark ? "#1f1c18" : "#fff",
      },
      Tree: {
        indentSize: 12,
        paddingXS: 2,
        fontSize: 16,
      },
    },
  };
};
