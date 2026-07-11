import { create } from 'zustand';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

// 将 Supabase 英文错误翻译为中文
function translateError(message: string): string {
  const map: Record<string, string> = {
    'Invalid login credentials': '邮箱或密码错误',
    'Email not confirmed': '邮箱未确认，请先去邮箱点确认链接',
    'User already registered': '该邮箱已注册',
    'Password should be at least 6 characters': '密码至少需要 6 位',
    'Email rate limit exceeded': '请求过于频繁，请稍后再试',
    'Signup requires a valid password': '密码无效，至少 6 位',
    'Unable to validate email address': '邮箱格式不正确',
  };
  for (const [en, zh] of Object.entries(map)) {
    if (message.includes(en)) return zh;
  }
  return message;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  init: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  error: null,

  init: async () => {
    try {
      const { data } = await supabase.auth.getSession();
      set({ user: data.session?.user ?? null, loading: false });
    } catch {
      set({ user: null, loading: false });
    }

    supabase.auth.onAuthStateChange((_event, session) => {
      set({ user: session?.user ?? null });
    });
  },

  signIn: async (email, password) => {
    set({ error: null });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      set({ error: translateError(error.message) });
      throw error;
    }
  },

  signUp: async (email, password) => {
    set({ error: null });
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      set({ error: translateError(error.message) });
      throw error;
    }
    // 如果需要邮箱确认
    if (data.user && !data.session) {
      set({ error: '注册成功，请查收邮箱确认链接后登录' });
    }
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null });
  },

  clearError: () => set({ error: null }),
}));
