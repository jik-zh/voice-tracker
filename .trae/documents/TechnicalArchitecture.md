## 1. 架构设计

```mermaid
flowchart TD
    A["前端应用 (React + TS)"] --> B["UI 组件层"]
    A --> C["状态管理层 (Zustand)"]
    A --> D["数据持久层 (LocalStorage)"]
    A --> E["浏览器原生API"]
    
    B --> B1["记录工作台"]
    B --> B2["记录列表表格"]
    B --> B3["数据看板"]
    B --> B4["设置面板"]
    
    C --> C1["记录Store"]
    C --> C2["设置Store"]
    
    D --> D1["records"]
    D --> D2["settings"]
    
    E --> E1["Web Speech API"]
    E --> E2["LocalStorage API"]
```

纯前端架构，无后端服务。数据通过浏览器 LocalStorage 持久化，语音识别使用浏览器原生 Web Speech API。

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：Tailwind CSS@3
- **状态管理**：Zustand（轻量、无样板代码）
- **图表库**：Recharts（React 原生、声明式）
- **图标库**：lucide-react
- **语音识别**：Web Speech API (SpeechRecognition)
- **数据存储**：浏览器 LocalStorage（无需后端）
- **初始化工具**：vite-init (react-ts 模板)

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 主页面，包含记录工作台、列表、看板（单页应用，标签页切换） |

采用单页应用 + 标签页切换的设计，避免路由跳转打断记录心流。三个主标签：
- **工作台**：语音录入与快捷输入
- **记录列表**：所有记录的表格展示与管理
- **数据看板**：统计图表与指标

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    Record ||--o{ Tag : has
    Record {
        string id PK
        string type "task | reflection"
        string content "记录内容"
        string status "pending | done"
        string date "YYYY-MM-DD"
        datetime createdAt
        datetime updatedAt
        string category "分类标签"
    }
    Settings {
        string lang "语音识别语言"
        string theme "light | dark"
        datetime updatedAt
    }
```

### 4.2 数据定义语言

```typescript
// 记录类型
type RecordType = 'task' | 'reflection';

// 任务状态
type TaskStatus = 'pending' | 'done';

// 单条记录
interface Record {
  id: string;
  type: RecordType;
  content: string;
  status: TaskStatus;
  date: string;          // YYYY-MM-DD
  category: string;      // 分类：工作/学习/生活/健康等
  createdAt: number;
  updatedAt: number;
}

// 用户设置
interface Settings {
  lang: string;          // 默认 'zh-CN'
  theme: 'light' | 'dark';
  updatedAt: number;
}

// LocalStorage 键
const STORAGE_KEYS = {
  records: 'voice-tracker:records',
  settings: 'voice-tracker:settings',
} as const;
```

## 5. 核心模块说明

### 5.1 语音识别 Hook (useSpeechRecognition)

封装 Web Speech API，提供：
- `start()` / `stop()` / `abort()` 控制方法
- `transcript` 实时转写文本
- `isListening` 状态
- `error` 错误信息
- 自动兼容性检测与降级提示

### 5.2 记录管理 Store (useRecordStore)

使用 Zustand 管理：
- `records: Record[]` 所有记录
- `addRecord(content, type, category)` 新增
- `updateRecord(id, patch)` 更新
- `deleteRecord(id)` 删除
- `toggleStatus(id)` 切换任务完成状态
- 自动同步到 LocalStorage

### 5.3 数据看板统计

基于 records 派生计算：
- 今日任务数与完成率
- 连续打卡天数
- 近7天任务完成趋势
- 反思热力图数据（按日期聚合）
- 任务分类分布

## 6. 兼容性处理

- **语音识别降级**：检测 `window.SpeechRecognition || window.webkitSpeechRecognition`，不支持时隐藏语音按钮，仅显示文本输入
- **浏览器兼容**：优先支持 Chrome/Edge，Safari 使用 webkit 前缀
- **数据迁移**：LocalStorage 读取时做版本校验与数据迁移
