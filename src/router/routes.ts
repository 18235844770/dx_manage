import type { RouteRecordRaw } from 'vue-router';
import Login from '../pages/login/index.vue';
import AppLayout from '../components/common/AppLayout.vue';
import Dashboard from '../pages/dashboard/index.vue';
import SceneList from '../pages/scenes/list.vue';
import SceneEdit from '../pages/scenes/edit.vue';
import RakeList from '../pages/rakeRules/list.vue';
import RakeEdit from '../pages/rakeRules/edit.vue';
import AgentRulesList from '../pages/agentRules/list.vue';
import AgentRulesEdit from '../pages/agentRules/edit.vue';
import UserList from '../pages/users/list.vue';
import UserDetail from '../pages/users/detail.vue';
import MatchList from '../pages/matches/list.vue';
import MatchDetail from '../pages/matches/detail.vue';
import RechargeReport from '../pages/finance/recharge.vue';
import RakeReport from '../pages/finance/rake.vue';
import AgentProfitReport from '../pages/finance/agentProfit.vue';
import RiskAlerts from '../pages/risk/alerts.vue';
import RiskConfig from '../pages/risk/config.vue';
import Forbidden from '../pages/error/403.vue';

export const routes: RouteRecordRaw[] = [
  { path: "/login", component: Login },
  { path: "/403", component: Forbidden },
  {
    path: "/",
    component: AppLayout,
    children: [
      { path: "", redirect: "/dashboard" },
      { path: "dashboard", component: Dashboard, meta: { perm: "dashboard:view" } },
      { path: "scenes", component: SceneList, meta: { perm: "scene:view" } },
      { path: "scenes/edit/:id?", component: SceneEdit, meta: { perm: "scene:edit", activeMenu: "/scenes" } },
      { path: "rake-rules", component: RakeList, meta: { perm: "rake:view" } },
      { path: "rake-rules/edit/:id?", component: RakeEdit, meta: { perm: "rake:edit", activeMenu: "/rake-rules" } },
      { path: "agent-rules", component: AgentRulesList, meta: { perm: "agent:view" } },
      { path: "agent-rules/edit/:id?", component: AgentRulesEdit, meta: { perm: "agent:edit", activeMenu: "/agent-rules" } },
      { path: "users", component: UserList, meta: { perm: "user:view" } },
      { path: "users/:id", component: UserDetail, meta: { perm: "user:view", activeMenu: "/users" } },
      { path: "matches", component: MatchList, meta: { perm: "match:view" } },
      { path: "matches/:id", component: MatchDetail, meta: { perm: "match:view", activeMenu: "/matches" } },
      { path: "finance/recharge", component: RechargeReport, meta: { perm: "finance:view" } },
      { path: "finance/rake", component: RakeReport, meta: { perm: "finance:view" } },
      { path: "finance/agent", component: AgentProfitReport, meta: { perm: "finance:view" } },
      { path: "risk/alerts", component: RiskAlerts, meta: { perm: "risk:view" } },
      { path: "risk/config", component: RiskConfig, meta: { perm: "risk:edit" } }
    ]
  }
];

