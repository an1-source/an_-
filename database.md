# 数据库信息（Supabase）

新闻列表的前端在 `frontend/`，后台与数据库全部使用 Supabase（托管 Postgres + PostgREST + RLS），
没有本地 backend 代码，也没有修改仓库中任何 `backend` 目录。

## 1. 项目连接信息

| 项目 | 值 |
| --- | --- |
| Project Ref | `jnzigrtvrvlvrqcunqdq` |
| API URL | `https://jnzigrtvrvlvrqcunqdq.supabase.co` |
| REST 端点 | `https://jnzigrtvrvlvrqcunqdq.supabase.co/rest/v1` |
| Publishable Key | `sb_publishable_hDuTfYVHllEfMM1A-W1BIA_cillRotA` |
| Legacy anon Key | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpuemlncnR2cnZsdnJxY3VucWRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MTA3MTMsImV4cCI6MjExMDk4NjcxM30.J86dVqHaCfogK5eZu6gNLIxobWw7Kg4oyInulvZRZPY` |
| 区域 | 由 Supabase 控制台分配（URL 前缀 jnzigrtvrvlvrqcunqdq） |
| MCP 接入 | `https://mcp.supabase.com/mcp?project_ref=jnzigrtvrvlvrqcunqdq&features=docs,account,database,debugging,development,functions,branching,feedback,notebooks` |

> 两个 key 都是可公开的客户端密钥（publishable / legacy anon），仅具备被 RLS 允许的权限；
> `service_role` 密钥没有写入本仓库，任何前端代码都不得使用它。

前端通过 `frontend/.env` 读取：

```
VITE_SUPABASE_URL=https://jnzigrtvrvlvrqcunqdq.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_hDuTfYVHllEfMM1A-W1BIA_cillRotA
```

## 2. 数据表 `public.an_news`

表注释：新闻列表演示数据表（高级网页设计作业）

| 字段 | 类型 | 约束 / 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | bigint | PK，identity always | 新闻编号 |
| `title` | text | NOT NULL | 标题 |
| `category` | text | NOT NULL | 分类：科技/财经/教育/社会/健康/文化/体育/环境 |
| `summary` | text | 可空 | 摘要（列表展示） |
| `content` | text | 可空 | 正文（详情弹窗展示） |
| `author` | text | 可空 | 作者 |
| `source` | text | 可空 | 来源媒体 |
| `views` | integer | NOT NULL，默认 0 | 阅读量 |
| `is_top` | boolean | NOT NULL，默认 false | 是否置顶（头条） |
| `published_at` | timestamptz | NOT NULL，默认 now() | 发布时间 |
| `created_at` | timestamptz | NOT NULL，默认 now() | 入库时间 |

索引：主键 `id`；列表默认按 `published_at desc` 排序，20 条数据量下无需额外索引。

### 模拟数据

- 共 **20 条**，均为原创中文新闻摘要 + 正文，覆盖 8 个分类；
- 其中 `is_top = true` 的 **3 条**（头条展示）；
- 阅读量区间 1,000 ~ 15,000，用于「阅读排行」与「阅读最多」排序演示。

当前统计（MCP 查询结果）：

```
total = 20，tops = 3，categories = 8
```

示例：

| id | 标题 | 分类 | 置顶 | 阅读 |
| --- | --- | --- | --- | --- |
| 1 | 国产开源大模型发布 32B 版本，推理成本下降四成 | 科技 | 是 | 12480 |
| 2 | 前三季度新能源汽车出口同比增长 28% | 财经 | 否 | 9860 |
| 3 | 多所高校试点人工智能通识课，覆盖本科一年级 | 教育 | 否 | 7430 |
| 5 | 国家卫健委提示：流感高发季应尽早接种疫苗 | 健康 | 否 | 15320 |

## 3. 行级安全（RLS）

- `public.an_news` 已启用 RLS；
- 策略 `an_news_public_read`：`SELECT`，作用于 `anon` 与 `authenticated`，`USING (true)`；
- 未开放 INSERT / UPDATE / DELETE 策略，因此前端只读，匿名密钥无法篡改数据。

## 4. 建表与种子数据（可在 SQL Editor 重放）

```sql
create table if not exists public.an_news (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null,
  summary text,
  content text,
  author text,
  source text,
  views integer not null default 0,
  is_top boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

comment on table public.an_news is '新闻列表演示数据表（高级网页设计作业）';

alter table public.an_news enable row level security;

create policy an_news_public_read
  on public.an_news
  for select
  to anon, authenticated
  using (true);

-- 20 条种子数据通过 Supabase MCP（execute_sql / apply_migration）批量写入，
-- 以 id 1~20 依次插入 titles / summaries / contents，这里不再重复整段 INSERT。
```

## 5. 前端如何访问

- 依赖：`@supabase/supabase-js`（安装在 `frontend/node_modules`，本地依赖，未使用 CDN）；
- 客户端：[frontend/src/lib/supabase.ts](../frontend/src/lib/supabase.ts)；
- 列表页：[frontend/src/App.tsx](../frontend/src/App.tsx)，查询语句等价于：

```ts
supabase.from('an_news').select('*').order('published_at', { ascending: false })
```

访问过程在浏览器控制台输出：

```
📤 Supabase 请求 → { 表: 'public.an_news', 语句: 'select(*).order(published_at, desc)', 地址: ... }
📥 Supabase 响应 ← { 行数: 20, 耗时: 'xxx ms', 错误: null }
```

## 6. 自检语句

```sql
-- 总数 / 置顶数 / 分类数
select count(*) filter (where true)            as total,
       count(*) filter (where is_top)          as tops,
       count(distinct category)                as categories
from public.an_news;

-- 是否只读可匿名访问
select id, title, category, is_top, views
from public.an_news
order by published_at desc
limit 5;
```
