// шрифты
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/700.css';

import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { PrivateRoute } from "./utils/PrivateRoute";
import { ROLES } from "./types/Role";
import UnauthorizedPage from "./pages/UnauthorizedPage";
import Sessions from "./pages/Sessions/Sessions";
import ManageSessions from "./pages/master/ManageSessions";
import SessionsEditorV2 from "./pages/master/SessionsEditor";
import SessionInfo from "./pages/Sessions/Session";
import { AuthProvider } from "./contexts/AuthContext";
import { Login } from "./pages/Login";
import Characters from "./pages/characters/Characters";

import Users from "./pages/master/Users";
import Reg from "./pages/Reg";
import CharacterSchemas from "./pages/master/SystemSchemaEditor/ListSchemas";

import "antd/dist/reset.css"; // Или 'antd/dist/antd.css' для старой версии
import { ConfigProvider, App as AppAntD } from "antd";
import MainPage from "./pages/MainPage";
import React, { Suspense } from "react";
import CharacterMain from "./pages/characters/renderV2/CharacterMain";
import { getTypewriterTheme } from "./assets/const";
import { ThemeProvider } from "./contexts/ThemeProvider";
import { useTheme } from "./contexts/ThemeContext";
import { Applications } from "./pages/master/Applications";
import NotFoundPage from "./pages/NotFoundPage";
import MasterPanel from "./pages/master/MasterPanel";

import GuildMainPage from "./pages/tools/dnd-guild/GuildMainPage";
import ToolsMainPage from "./pages/tools/ToolsMainPage";
import WikiPage from "./pages/tools/wiki/WikiPage";
import City from "./pages/tools/dnd-guild/City/City";
import GuildWeapon from "./pages/tools/dnd-guild/WeaponGen/GuildWeapon";
import HistoryMain from "./pages/tools/dnd-guild/History/HistoryMain";
import { Necropolis } from "./pages/tools/dnd-guild/Necropolis/Necropolis";
import AchievementsPage from "./pages/tools/dnd-guild/achievements/AchievementsPage";

const CharacterSchemasEditor = React.lazy(
  () => import("./pages/master/SystemSchemaEditor/ListSchemasEditor"),
);
const MdEditor = React.lazy(() => import("./pages/tools/wiki/MdEditor"));

function AppContent() {
  const { mode } = useTheme();

  return (
    <AppAntD>
      <ConfigProvider theme={getTypewriterTheme(mode)}>
        <BrowserRouter basename="/">
          <AuthProvider>
            <Suspense fallback={<div>Загрузка...</div>}>
              <Routes>
                {/* Публичные страницы */}
                <Route path="/" element={<MainPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/reg" element={<Reg />} />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />
                <Route path="*" element={<NotFoundPage />} />

                {/* Sessions */}
                <Route path="/sessions">
                  <Route index element={<Sessions />} />
                  <Route path=":id" element={<SessionInfo />} />
                </Route>

                {/* Tools (открытые разделы) */}
                <Route path="/tools">
                  <Route index element={<ToolsMainPage />} />

                  <Route path="wiki">
                    <Route index element={<WikiPage />} />
                    <Route path=":id" element={<WikiPage />} />
                  </Route>

                  <Route path="guild">
                    <Route index element={<GuildMainPage />} />
                    <Route
                      path="achievements"
                      element={<AchievementsPage />}
                    />
                    <Route path="city" element={<City />} />
                    <Route path="weapon" element={<GuildWeapon />} />
                    <Route path="history" element={<HistoryMain />} />
                    <Route path="necropolis" element={<Necropolis />} />
                  </Route>
                </Route>

                {/* 1. Доступно любым авторизованным пользователям */}
                <Route element={<PrivateRoute />}>
                  <Route path="/characters">
                    <Route index element={<Characters />} />
                    <Route path=":id" element={<CharacterMain />} />
                  </Route>

                  {/* 2. Доступно только с ролью "master" */}
                  <Route
                    element={<PrivateRoute allowedRoles={[ROLES.master]} />}
                  >
                    {/* Единственный защищённый подраздел внутри tools */}
                    <Route path="/tools/wiki/edit/:id" element={<MdEditor />} />

                    {/* Вся панель управления */}
                    <Route path="/manage">
                      <Route index element={<MasterPanel />} />
                      <Route path="users" element={<Users />} />

                      <Route path="sessions">
                        <Route index element={<ManageSessions />} />
                        <Route
                          path="new"
                          element={<SessionsEditorV2 mode="create" />}
                        />
                        <Route
                          path=":id"
                          element={<SessionsEditorV2 mode="edit" />}
                        />
                      </Route>

                      <Route path="applications">
                        <Route index element={<Applications />} />
                      </Route>

                      <Route path="schemas">
                        <Route index element={<CharacterSchemas />} />
                        <Route
                          path=":id"
                          element={<CharacterSchemasEditor />}
                        />
                      </Route>
                    </Route>
                  </Route>
                </Route>
              </Routes>
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </ConfigProvider>
    </AppAntD>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
