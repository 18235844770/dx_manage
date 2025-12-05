# 前端管理端开发文档（Admin Console）V1.0

项目：打旋牌线上对局平台-管理端
 目标：配置场次/抽成/代理规则、用户风控、对局审计与报表

------

## 0. 技术栈与基础约定

### 0.1 推荐技术栈

- 框架：**Vue3 + TypeScript + Vite**
- UI：**Element Plus**（表单/表格/弹窗/分页成熟）
- 路由：Vue Router 4
- 状态：Pinia
- 图表：ECharts 5
- 网络：axios（带拦截器）
- 权限控制：前端路由守卫 + 指令控制 + 后端 RBAC

> 选 Vue3 的原因：和 uniapp 玩家端同语系，复用类型/接口定义成本低。

### 0.2 代码风格

- TS strict
- 所有接口返回统一 `ApiResponse<T>`
- 权限点位全部标 `perm`，页面/按钮按权限渲染
- 配置类数据（抽成/代理比例）使用 JSON Schema 校验

------

## 1. 工程结构

```
admin/
  src/
    pages/
      login/
      dashboard/
      scenes/
        list.vue
        edit.vue
      rakeRules/
        list.vue
        edit.vue
      agentRules/
        edit.vue
      users/
        list.vue
        detail.vue
      matches/
        list.vue
        detail.vue
      finance/
        recharge.vue
        rake.vue
        agentProfit.vue
      risk/
        alerts.vue
        config.vue
    components/
      common/
        AppLayout.vue
        SideMenu.vue
        TopBar.vue
        SearchForm.vue
        JsonEditor.vue
        ConfirmDialog.vue
      scenes/
        SceneForm.vue
      rules/
        LadderEditor.vue
    store/
      auth.ts
      app.ts
      dict.ts
    services/
      http.ts
      auth.api.ts
      scenes.api.ts
      rules.api.ts
      users.api.ts
      matches.api.ts
      finance.api.ts
      risk.api.ts
    types/
      api.ts
      auth.ts
      scenes.ts
      rules.ts
      users.ts
      matches.ts
      finance.ts
      risk.ts
    router/
      index.ts
      routes.ts
    utils/
      perms.ts
      schema.ts
      format.ts
      download.ts
    main.ts
    App.vue
```

------

## 2. 路由与权限

### 2.1 路由表（routes.ts）

```
export const routes = [
  { path: "/login", component: Login },
  {
    path: "/",
    component: AppLayout,
    children: [
      { path: "dashboard", component: Dashboard, meta:{perm:"dashboard:view"} },
      { path: "scenes", component: SceneList, meta:{perm:"scene:view"} },
      { path: "scenes/edit/:id?", component: SceneEdit, meta:{perm:"scene:edit"} },
      { path: "rake-rules", component: RakeList, meta:{perm:"rake:view"} },
      { path: "rake-rules/edit/:id?", component: RakeEdit, meta:{perm:"rake:edit"} },
      { path: "agent-rules", component: AgentRulesEdit, meta:{perm:"agent:edit"} },
      { path: "users", component: UserList, meta:{perm:"user:view"} },
      { path: "users/:id", component: UserDetail, meta:{perm:"user:view"} },
      { path: "matches", component: MatchList, meta:{perm:"match:view"} },
      { path: "matches/:id", component: MatchDetail, meta:{perm:"match:view"} },
      { path: "finance/recharge", component: RechargeReport, meta:{perm:"finance:view"} },
      { path: "finance/rake", component: RakeReport, meta:{perm:"finance:view"} },
      { path: "finance/agent", component: AgentProfitReport, meta:{perm:"finance:view"} },
      { path: "risk/alerts", component: RiskAlerts, meta:{perm:"risk:view"} },
      { path: "risk/config", component: RiskConfig, meta:{perm:"risk:edit"} }
    ]
  }
];
```

### 2.2 路由守卫

- 未登录 → /login
- 已登录但无 perm → 403 页面或重定向 dashboard
- perm 来自 `/admin/me` 或 login 返回

```
router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (to.path !== "/login" && !auth.token) return "/login";
  if (to.meta.perm && !auth.hasPerm(to.meta.perm as string)) return "/403";
});
```

### 2.3 权限指令

```
// v-perm="'scene:edit'"
app.directive("perm", {
  mounted(el, binding) {
    const auth = useAuthStore();
    if (!auth.hasPerm(binding.value)) el.remove();
  }
});
```

------

## 3. 网络层与类型

### 3.1 ApiResponse

```
export interface ApiResponse<T> {
  code: number;
  msg: string;
  data: T;
  traceId?: string;
}
```

### 3.2 axios 拦截器（http.ts）

- 自动带 token
- code!=0 toast
- 401 自动登出

------

## 4. 功能模块开发细则

------

### 4.1 登录与账号（admin/login）

**页面目标**：管理员登录、获取 token、拉取权限与基本信息。

UI：

- 用户名/密码
- 登录按钮
- 错误提示

接口：

- `POST /admin/auth/login`
- `GET /admin/me`

登录成功后：

- `authStore.setToken()`
- `authStore.setPerms()`
- 跳转 `/dashboard`

------

### 4.2 仪表盘（dashboard）

展示核心 KPI：

- 今日/本周 DAU、对局数
- 今日充值金额、充值笔数
- 今日抽成收入
- 代理分润支出
- 风控警报数

实现：

- 卡片 + 折线/柱状图
- 数据接口：`GET /admin/dashboard/summary`
- 图表组件封装 `useChart()` 支持自适应 resize

------

### 4.3 场次管理（scenes）

#### 4.3.1 场次列表 list.vue

表格字段：

- 场次ID、名称
- 人数 seat_count
- min_in / max_in
- 皮 base_pi / 屁 min_unit_pi
- 芒果/啵啵开关
- 距离阈值 meters
- 绑定抽成规则
- 状态（启用/停用）

功能：

- 搜索（名称/状态）
- 新增/编辑/复制场次
- 启用/停用
- 分页

接口：

- `GET /admin/scenes`
- `PUT /admin/scenes/{id}/status`

#### 4.3.2 场次编辑 edit.vue

表单（SceneForm.vue）：

- 基础信息：name、seat_count
- 入场：min_in、max_in
- 底注：base_pi、min_unit_pi
- 规则：mango_enabled、bobo_enabled
- 距离阈值：distance_threshold_m
- 抽成规则选择（下拉）
- 保存/取消

校验：

- min_in < max_in
- base_pi >0, min_unit_pi>0
- `min_unit_pi` 默认=base_pi
- distance 允许 0（0=不限制）

接口：

- `POST /admin/scenes`
- `PUT /admin/scenes/{id}`
- `GET /admin/rake_rules/options`

------

### 4.4 抽成规则管理（rakeRules）

#### 4.4.1 列表 list.vue

字段：

- 规则ID、类型 ratio/fixed/ladder
- 绑定场次
- 生效时间
- 备注
- 状态

操作：

- 新增/编辑/复制
- 启用/停用

接口：

- `GET /admin/rake_rules`

#### 4.4.2 编辑 edit.vue

支持三种类型：

1. **固定比例（ratio）**

- ratio: 0~1
- min/max（可选）

1. **固定数值（fixed）**

- fixed_points
- min/max（可选）

1. **阶梯（ladder）**

- 阶梯表：
  - `[ {from,to,ratio} ... ]`
- 使用 `LadderEditor.vue` 可增删行
- 前端校验：
  - 阶梯区间无重叠
  - from < to
  - ratio 合法

配置展示与提交：

- UI 拼成 `config_json`
- 提交给后端

接口：

- `POST /admin/rake_rules`
- `PUT /admin/rake_rules/{id}`

------

### 4.5 代理规则管理（agentRules）

**单页 edit.vue**
 配置：

- max_level（层级数）
- L1/L2/L3…比例（JSON 或表格）
- L1 与平台 4:6 是固定默认
- 支持预览“分润示例”

UI：

- 用 `JsonEditor.vue` 或表格编辑
- 前端用 JSON Schema 校验：
  - sum(levelRatios) <= 0.4（L1池）或 <=1（按你最终口径）
  - 每级 0~1

接口：

- `GET /admin/agent_rules`
- `PUT /admin/agent_rules`

------

### 4.6 用户管理（users）

#### 4.6.1 列表 list.vue

字段：

- 用户ID、手机号
- 昵称
- 当前积分余额
- 绑定代理（上级ID）
- 状态 normal/banned
- 注册时间

功能：

- 搜索：手机号/昵称/状态
- 封禁/解封
- 查看详情
- 手动补扣积分（弹窗）

接口：

- `GET /admin/users`
- `PUT /admin/users/{id}/ban`
- `POST /admin/users/{id}/adjust_points`

#### 4.6.2 详情 detail.vue

tabs：

1. 基础资料
2. 钱包流水（billing_logs）
3. 对局记录（matches）
4. 邀请链路/代理贡献（agent_path）

------

### 4.7 对局审计与复盘（matches）

#### 4.7.1 列表 list.vue

字段：

- match_id、table_id、scene
- 时间、参与人数
- 赢家（匿名展示为 seat/alias）
- 赢家赢得积分、抽成
- mango_streak 结果类型（修忙/皱芒/正常）
- 风控标记（同IP/近距离/高频同桌）

功能：

- 按时间/场次/风控类型过滤
- 导出 CSV
- 查看详情

接口：

- `GET /admin/matches`

#### 4.7.2 详情 detail.vue

展示：

- 匿名座位映射
- rounds 时间线（actions_json）
- 结算明细（rake_json、agent_share）
- 复盘演示（只给管理员层面看全量）

------

### 4.8 财务报表（finance）

三个页面：

1. **充值报表 recharge.vue**
   - 日/周/月充值金额、笔数、充值档位占比
2. **抽成报表 rake.vue**
   - 按场次/时间维度聚合抽成
   - 阶梯规则命中占比
3. **代理分润报表 agentProfit.vue**
   - L1/L2/L3 分润统计
   - TOP 代理排行

实现：

- ECharts + 表格
- 支持导出 Excel/CSV

接口：

- `GET /admin/reports/recharge`
- `GET /admin/reports/rake`
- `GET /admin/reports/agent_profit`

------

### 4.9 风控/异常（risk）

#### 4.9.1 风控警报 alerts.vue

展示：

- 同IP尝试同桌
- 近距离尝试同桌
- 高频同桌
- 异常胜率（预留）

支持：

- 查看关联用户/对局
- 一键封禁/解除
- 标记已处理

接口：

- `GET /admin/risk/alerts`
- `PUT /admin/risk/alerts/{id}/resolve`

#### 4.9.2 风控配置 config.vue

配置项：

- 距离阈值默认值
- 同桌频率阈值
- 异常胜率阈值
- 是否允许无定位进入

接口：

- `GET/PUT /admin/risk/config`

------

## 5. 通用组件实现

### 5.1 JsonEditor.vue

- 用 monaco-editor 或 codemirror
- 双向绑定 JSON
- 校验失败高亮并禁用保存

### 5.2 SearchForm.vue

- 支持 schema 驱动搜索表单
- 自动拼 query 参数

### 5.3 ConfirmDialog.vue

- 全局 confirm
- Promise 风格，减少重复代码

------

## 6. 错误处理与可观测性

- 全局 axios error → toast + traceId 展示
- 页面级 loading skeleton
- 提交成功统一 message
- 关键操作（封禁、修改规则）要求二次确认 + 操作原因输入
- 操作原因传给后端写审计日志

------

## 7. 前端测试（管理端）

### 7.1 单测

- rules config JSON 校验
- LadderEditor 的区间合法性
- 权限指令 v-perm

### 7.2 E2E（Playwright）

冒烟链路：

1. 管理员登录
2. 场次列表可展示
3. 新增场次并保存
4. 新增抽成规则并绑定场次
5. 修改代理比例并保存
6. 封禁用户 → 状态变化
7. 打开对局详情 → rounds/timeLine 展示