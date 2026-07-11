# Supabase 配置指南

本指南帮助你配置 Supabase，实现手机和电脑数据云同步。

## 第一步：注册并创建项目

1. 访问 https://supabase.com 注册账号（可用 GitHub 登录）
2. 点击 **New Project** 创建新项目
3. 填写项目名（如 `voice-tracker`），设置数据库密码，选择离你最近的区域（如 Northeast Asia - Singapore）
4. 等待 1-2 分钟项目初始化完成

## 第二步：创建数据表

1. 进入项目后，点击左侧 **SQL Editor**
2. 将下方 SQL 粘贴进去，点击 **Run** 执行：

```sql
-- 创建记录表
create table if not exists records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  type text not null check (type in ('task','reflection')),
  content text not null,
  status text not null default 'pending' check (status in ('pending','done')),
  date date not null,
  category text not null default '其他',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 启用行级安全（RLS）：用户只能看到和操作自己的数据
alter table records enable row level security;

create policy "用户查看自己的记录" on records
  for select using (auth.uid() = user_id);

create policy "用户插入自己的记录" on records
  for insert with check (auth.uid() = user_id);

create policy "用户更新自己的记录" on records
  for update using (auth.uid() = user_id);

create policy "用户删除自己的记录" on records
  for delete using (auth.uid() = user_id);

-- 自动填充 user_id（插入时自动取当前登录用户 ID）
create or replace function set_user_id()
returns trigger as $$
begin
  new.user_id := auth.uid();
  return new;
end;
$$ language plpgsql security definer;

create trigger set_user_id_on_insert
  before insert on records
  for each row execute function set_user_id();

-- 自动更新 updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at := now();
  return new;
end;
$$ language plpgsql;

create trigger update_updated_at_on_modify
  before update on records
  for each row execute function update_updated_at();
```

## 第三步：获取 API 密钥

1. 点击左侧 **Settings**（齿轮图标）> **API**
2. 复制以下两个值：
   - **Project URL**：形如 `https://xxxxx.supabase.co`
   - **anon public key**：一长串以 `eyJ` 开头的字符串

## 第四步：配置本地环境变量

1. 打开项目根目录的 `.env` 文件
2. 填入你复制的值：

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...你的完整key
```

3. 重启开发服务器（修改 .env 后需重启才生效）

## 第五步：注册账号并使用

1. 打开应用，会显示登录页
2. 点击"注册"，用邮箱和密码创建账号
3. 如果 Supabase 默认开启了邮箱确认，去邮箱点确认链接
4. 登录后即可使用，数据自动同步到云端

> **提示**：若想关闭邮箱确认（方便测试），去 Supabase > Authentication > Providers > Email，关闭 "Confirm email"

## 第六步：部署到 Vercel（手机访问）

1. 将代码推送到 GitHub 仓库
2. 访问 https://vercel.com 用 GitHub 登录
3. 点击 **New Project**，导入你的 GitHub 仓库
4. 在 **Environment Variables** 中添加：
   - `VITE_SUPABASE_URL` = 你的 Supabase URL
   - `VITE_SUPABASE_ANON_KEY` = 你的 anon key
5. 点击 **Deploy**，等待构建完成
6. 获得 `https://你的项目.vercel.app` 网址，手机浏览器打开即可

部署后，手机和电脑访问同一个网址，登录同一账号，数据自动互通。

## 常见问题

**Q: 语音识别在手机上不工作？**
A: 确保用 Chrome 或 Edge 浏览器打开，且网站是 HTTPS（Vercel 默认就是）。iOS Safari 对语音识别支持很差。

**Q: 数据会丢失吗？**
A: 数据存在 Supabase 云数据库，只要你不删项目就不会丢。也可在 Header 设置中导出 JSON 备份。

**Q: 免费额度够用吗？**
A: Supabase 免费版有 500MB 数据库、50000 月活用户，个人使用完全够。Vercel 免费版也够个人项目用。
