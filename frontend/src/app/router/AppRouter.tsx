import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { MainLayout } from "../../layouts/MainLayout";

import { DashboardPage } from "../../pages/DashboardPage";
import { ChatPage } from "../../pages/ChatPage";
import { KnowledgeBasePage } from "../../pages/KnowledgeBasePage";
import { DocumentsPage } from "../../pages/DocumentsPage";
import { AgentsPage } from "../../pages/AgentsPage";
import { SettingsPage } from "../../pages/SettingsPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/knowledge-base" element={<KnowledgeBasePage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/agents" element={<AgentsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
