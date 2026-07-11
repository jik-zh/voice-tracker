import { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { Mic, Mail, Lock, Loader2, AlertCircle } from 'lucide-react';

export default function Login() {
  const { signIn, signUp, error, clearError } = useAuthStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password);
      }
    } catch {
      // 错误已在 store 中设置
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    clearError();
    setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg p-4">
        <div className="card max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-light">
            <AlertCircle className="h-7 w-7 text-accent" />
          </div>
          <h1 className="mb-2 font-serif text-xl text-txt">未配置 Supabase</h1>
          <p className="mb-4 text-sm text-txt-secondary">
            请先在项目根目录的 <code className="rounded bg-surface-alt px-1.5 py-0.5 text-xs">.env</code> 文件中填入 Supabase URL 和 Key，然后重启开发服务器。
          </p>
          <p className="text-xs text-txt-muted">
            参考项目根目录的 <code className="rounded bg-surface-alt px-1.5 py-0.5">.env.example</code> 和 <code className="rounded bg-surface-alt px-1.5 py-0.5">SUPABASE_SETUP.md</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-card">
            <Mic className="h-7 w-7" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-txt">声记</h1>
          <p className="text-sm text-txt-muted">语音任务反思录 · 多端同步</p>
        </div>

        <div className="card p-6">
          {/* 模式切换 */}
          <div className="mb-5 flex gap-1 rounded-xl bg-surface-alt p-1">
            <button
              onClick={() => { clearError(); setMode('signin'); }}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                mode === 'signin' ? 'bg-surface text-primary shadow-soft' : 'text-txt-secondary'
              }`}
            >
              登录
            </button>
            <button
              onClick={switchMode}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                mode === 'signup' ? 'bg-surface text-primary shadow-soft' : 'text-txt-secondary'
              }`}
            >
              注册
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* 邮箱 */}
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-txt-muted" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="邮箱"
                className="input w-full pl-10"
                autoComplete="email"
                required
              />
            </div>

            {/* 密码 */}
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-txt-muted" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="密码（至少 6 位）"
                className="input w-full pl-10"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                minLength={6}
                required
              />
            </div>

            {error && (
              <p className="rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {mode === 'signin' ? '登录中…' : '注册中…'}
                </>
              ) : (
                mode === 'signin' ? '登录' : '创建账号'
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-txt-muted">
            {mode === 'signin' ? '没有账号？' : '已有账号？'}
            <button onClick={switchMode} className="ml-1 font-medium text-primary hover:underline">
              {mode === 'signin' ? '去注册' : '去登录'}
            </button>
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-txt-muted">
          数据通过 Supabase 加密存储，仅你本人可见
        </p>
      </div>
    </div>
  );
}
