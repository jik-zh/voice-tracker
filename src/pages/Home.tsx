import { useState } from 'react';
import Header from '@/components/Header';
import TabBar, { type TabKey } from '@/components/TabBar';
import Workspace from '@/pages/Workspace';
import Records from '@/pages/Records';
import Dashboard from '@/pages/Dashboard';
import { useSettingsStore } from '@/store/useSettingsStore';

export default function Home() {
  const [tab, setTab] = useState<TabKey>('workspace');
  const theme = useSettingsStore((s) => s.theme);

  // 同步主题到 documentElement（App 中已有，此处保留兜底）
  useState(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  });

  return (
    <div className="min-h-full pb-12">
      <Header />
      <div className="py-5">
        <TabBar active={tab} onChange={setTab} />
      </div>
      <main className="px-5 pb-8">
        {tab === 'workspace' && <Workspace />}
        {tab === 'records' && <Records />}
        {tab === 'dashboard' && <Dashboard />}
      </main>
    </div>
  );
}
