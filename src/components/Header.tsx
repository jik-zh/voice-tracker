import { Sun, Moon, Settings, Download, X, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useRecordStore } from '@/store/useRecordStore';
import { useAuthStore } from '@/store/useAuthStore';
import { CATEGORIES } from '@/types';
import { cn } from '@/lib/utils';

export default function Header() {
  const theme = useSettingsStore((s) => s.theme);
  const toggleTheme = useSettingsStore((s) => s.toggleTheme);
  const lang = useSettingsStore((s) => s.lang);
  const setLang = useSettingsStore((s) => s.setLang);
  const records = useRecordStore((s) => s.records);
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const [showSettings, setShowSettings] = useState(false);

  const userEmail = user?.email ?? '';
  const userInitial = userEmail.charAt(0).toUpperCase();

  const handleExport = () => {
    const data = JSON.stringify(records, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `records-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-soft">
            <span className="font-serif text-lg font-bold">声</span>
          </div>
          <div>
            <h1 className="font-serif text-lg font-bold leading-tight text-txt">声记</h1>
            <p className="text-xs leading-tight text-txt-muted">语音任务反思录</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* 用户头像 */}
          {userEmail && (
            <div className="mr-1 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-white">
                {userInitial}
              </div>
              <span className="hidden text-xs text-txt-secondary sm:inline">{userEmail}</span>
            </div>
          )}
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-txt-secondary transition-colors hover:bg-surface-alt hover:text-txt"
            aria-label="切换主题"
          >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="rounded-lg p-2 text-txt-secondary transition-colors hover:bg-surface-alt hover:text-txt"
            aria-label="设置"
          >
            <Settings className="h-5 w-5" />
          </button>
          <button
            onClick={() => signOut()}
            className="rounded-lg p-2 text-txt-secondary transition-colors hover:bg-accent/10 hover:text-accent"
            aria-label="退出登录"
            title="退出登录"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* 设置弹窗 */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 animate-fade-in"
          onClick={() => setShowSettings(false)}
        >
          <div
            className="card w-full max-w-sm p-6 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-lg text-txt">设置</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="rounded-lg p-1.5 text-txt-muted hover:bg-surface-alt"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* 语音语言 */}
              <div>
                <label className="mb-1.5 block text-sm text-txt-secondary">语音识别语言</label>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="input w-full"
                >
                  <option value="zh-CN">中文 (简体)</option>
                  <option value="en-US">English (US)</option>
                  <option value="ja-JP">日本語</option>
                </select>
              </div>

              {/* 主题 */}
              <div>
                <label className="mb-1.5 block text-sm text-txt-secondary">外观主题</label>
                <div className="flex gap-2">
                  {(['light', 'dark'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => useSettingsStore.getState().setTheme(t)}
                      className={cn(
                        'flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all',
                        theme === t
                          ? 'border-primary bg-primary-light text-primary'
                          : 'border-border text-txt-secondary hover:border-primary/50',
                      )}
                    >
                      {t === 'light' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                      {t === 'light' ? '浅色' : '深色'}
                    </button>
                  ))}
                </div>
              </div>

              {/* 数据导出 */}
              <div>
                <label className="mb-1.5 block text-sm text-txt-secondary">数据管理</label>
                <button onClick={handleExport} className="btn-outline w-full">
                  <Download className="h-4 w-4" />
                  导出全部记录 (JSON)
                </button>
                <p className="mt-2 text-xs text-txt-muted">共 {records.length} 条记录</p>
              </div>

              {/* 分类说明 */}
              <div className="rounded-xl bg-surface-alt p-3">
                <p className="mb-2 text-xs font-medium text-txt-secondary">可用分类</p>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => (
                    <span key={c} className="chip bg-surface text-txt-secondary">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
