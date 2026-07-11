import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecordStore } from '@/store/useRecordStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { Loader2 } from 'lucide-react';

export default function App() {
  const initAuth = useAuthStore((s) => s.init);
  const user = useAuthStore((s) => s.user);
  const authLoading = useAuthStore((s) => s.loading);
  const fetchRecords = useRecordStore((s) => s.fetchRecords);
  const clearRecords = useRecordStore((s) => s.clearRecords);
  const theme = useSettingsStore((s) => s.theme);

  // 初始化认证
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // 同步主题
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }, [theme]);

  // 用户变化时拉取/清空记录
  useEffect(() => {
    if (user) {
      fetchRecords();
    } else {
      clearRecords();
    }
  }, [user, fetchRecords, clearRecords]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={user ? <Home /> : <Login />} />
      </Routes>
    </Router>
  );
}
