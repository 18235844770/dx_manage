<template>
  <div class="user-detail-page" v-loading="loading">
    <el-card>
      <template #header>
        <div class="header">
          <el-button type="text" @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            返回列表
          </el-button>
          <div class="header-actions">
            <el-button type="primary" @click="showWalletDialog">
              设置余额
            </el-button>
            <el-button
              v-if="userInfo?.Status === 'normal'"
              type="danger"
              @click="handleBan"
            >
              封禁用户
            </el-button>
            <el-button
              v-else
              type="success"
              @click="handleUnban"
            >
              解封用户
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="userInfo" class="user-info">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="用户ID">{{ userInfo.ID }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ userInfo.Phone }}</el-descriptions-item>
          <el-descriptions-item label="昵称">{{ userInfo.Nickname || '-' }}</el-descriptions-item>
          <el-descriptions-item label="可用余额" v-if="walletInfo">
            <span class="points-balance">
              {{ formatNumber(walletInfo.BalanceAvailable ?? walletInfo.balanceAvailable ?? 0, 0) }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="冻结余额" v-if="walletInfo">
            {{ formatNumber(walletInfo.BalanceFrozen ?? walletInfo.balanceFrozen ?? 0, 0) }}
          </el-descriptions-item>
          <el-descriptions-item label="总余额" v-if="walletInfo">
            <span class="points-balance">
              {{ formatNumber(walletInfo.BalanceTotal ?? walletInfo.balanceTotal ?? 0, 0) }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="绑定代理">
            {{ userInfo.BindAgentID || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="邀请码">{{ userInfo.InviteCode || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="userInfo.Status === 'normal' ? 'success' : 'danger'">
              {{ userInfo.Status === 'normal' ? '正常' : '已封禁' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="注册时间">
            {{ formatDateTime(userInfo.CreatedAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间" v-if="userInfo.UpdatedAt">
            {{ formatDateTime(userInfo.UpdatedAt) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <el-tabs v-model="activeTab" class="detail-tabs" @tab-change="handleTabChange">
        <el-tab-pane label="基础资料" name="basic">
          <div class="tab-content">
            <el-descriptions :column="2" border v-if="userInfo">
              <el-descriptions-item label="用户ID">{{ userInfo.ID }}</el-descriptions-item>
              <el-descriptions-item label="手机号">{{ userInfo.Phone }}</el-descriptions-item>
              <el-descriptions-item label="昵称">{{ userInfo.Nickname || '-' }}</el-descriptions-item>
              <el-descriptions-item label="头像">
                <el-avatar v-if="userInfo.Avatar" :src="userInfo.Avatar" />
                <span v-else>-</span>
              </el-descriptions-item>
              <el-descriptions-item label="城市">
                {{ userInfo.LocationCity || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="状态">
                <el-tag :type="userInfo.Status === 'normal' ? 'success' : 'danger'">
                  {{ userInfo.Status === 'normal' ? '正常' : '已封禁' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="绑定代理ID">
                {{ userInfo.BindAgentID || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="邀请码">{{ userInfo.InviteCode || '-' }}</el-descriptions-item>
              <el-descriptions-item label="GPS坐标" v-if="userInfo.GPSLat && userInfo.GPSLng">
                {{ userInfo.GPSLat }}, {{ userInfo.GPSLng }}
              </el-descriptions-item>
              <el-descriptions-item label="注册时间" :span="2">
                {{ formatDateTime(userInfo.CreatedAt) }}
              </el-descriptions-item>
              <el-descriptions-item label="更新时间" :span="2" v-if="userInfo.UpdatedAt">
                {{ formatDateTime(userInfo.UpdatedAt) }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-tab-pane>

        <el-tab-pane label="钱包信息" name="wallet">
          <div class="tab-content">
            <el-descriptions :column="2" border v-if="walletInfo">
              <el-descriptions-item label="可用余额">
                <span class="points-balance">
                  {{ formatNumber(walletInfo.BalanceAvailable ?? walletInfo.balanceAvailable ?? 0, 0) }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="冻结余额">
                {{ formatNumber(walletInfo.BalanceFrozen ?? walletInfo.balanceFrozen ?? 0, 0) }}
              </el-descriptions-item>
              <el-descriptions-item label="总余额">
                <span class="points-balance">
                  {{ formatNumber(walletInfo.BalanceTotal ?? walletInfo.balanceTotal ?? 0, 0) }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="最后更新时间" v-if="walletInfo.UpdatedAt || walletInfo.updatedAt">
                {{ formatDateTime(walletInfo.UpdatedAt || walletInfo.updatedAt) }}
              </el-descriptions-item>
            </el-descriptions>
            <el-empty v-if="!walletInfo" description="暂无钱包信息" />
          </div>
        </el-tab-pane>

        <el-tab-pane label="钱包流水" name="billing">
          <div class="tab-content">
            <el-table :data="billingLogs" v-loading="billingLoading" style="width: 100%">
              <el-table-column label="ID" width="80">
                <template #default="{ row }">
                  {{ row.ID || row.id || '-' }}
                </template>
              </el-table-column>
              <el-table-column label="类型" width="120">
                <template #default="{ row }">
                  {{ row.Type || row.type || '-' }}
                </template>
              </el-table-column>
              <el-table-column label="金额" width="120" align="right">
                <template #default="{ row }">
                  <span :class="(row.Amount ?? row.amount ?? 0) >= 0 ? 'positive' : 'negative'">
                    {{ (row.Amount ?? row.amount ?? 0) >= 0 ? '+' : '' }}{{ formatNumber(row.Amount ?? row.amount ?? 0, 0) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="余额" width="120" align="right">
                <template #default="{ row }">
                  {{ formatNumber(row.BalanceAfter ?? row.balanceAfter ?? 0, 0) }}
                </template>
              </el-table-column>
              <el-table-column label="时间" width="180">
                <template #default="{ row }">
                  {{ formatDateTime(row.CreatedAt || row.createdAt) }}
                </template>
              </el-table-column>
            </el-table>
            <el-empty v-if="!billingLoading && billingLogs.length === 0" description="暂无钱包流水记录" />
          </div>
        </el-tab-pane>

        <el-tab-pane label="对局记录" name="matches">
          <div class="tab-content">
            <el-table :data="matches" v-loading="matchesLoading" style="width: 100%">
              <el-table-column label="对局ID" width="200">
                <template #default="{ row }">
                  {{ row.MatchID || row.matchId || '-' }}
                </template>
              </el-table-column>
              <el-table-column label="积分变化" width="120" align="right">
                <template #default="{ row }">
                  <span :class="(row.Delta ?? row.delta ?? 0) >= 0 ? 'positive' : 'negative'">
                    {{ (row.Delta ?? row.delta ?? 0) >= 0 ? '+' : '' }}{{ formatNumber(row.Delta ?? row.delta ?? 0, 0) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="结果">
                <template #default="{ row }">
                  {{ row.Result || row.result || '-' }}
                </template>
              </el-table-column>
              <el-table-column label="时间" width="180">
                <template #default="{ row }">
                  {{ formatDateTime(row.CreatedAt || row.createdAt) }}
                </template>
              </el-table-column>
            </el-table>
            <el-empty v-if="!matchesLoading && matches.length === 0" description="暂无对局记录" />
          </div>
        </el-tab-pane>

        <el-tab-pane label="邀请链路" name="agent">
          <div class="tab-content">
            <div v-if="agentPathStr && agentPathStr.trim()" class="agent-path">
              <el-tag
                v-for="(agentId, index) in parseAgentPath(agentPathStr)"
                :key="index"
                :type="index === 0 ? 'success' : 'info'"
                style="margin-right: 8px; margin-bottom: 8px;"
              >
                {{ index === 0 ? 'L1' : `L${index + 1}` }}: {{ agentId }}
              </el-tag>
            </div>
            <el-empty v-else description="暂无代理链路信息" />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <confirm-dialog ref="confirmRef" />

    <!-- 设置钱包余额对话框 -->
    <el-dialog v-model="walletDialogVisible" title="设置钱包余额" width="500px" @close="resetWalletForm">
      <el-form :model="walletForm" label-width="120px">
        <el-form-item label="可用余额">
          <el-input-number
            v-model="walletForm.balanceAvailable"
            :min="0"
            :precision="0"
            :step="100"
            style="width: 100%"
            placeholder="请输入可用余额"
          />
        </el-form-item>
        <el-form-item label="冻结余额">
          <el-input-number
            v-model="walletForm.balanceFrozen"
            :min="0"
            :precision="0"
            :step="100"
            style="width: 100%"
            placeholder="请输入冻结余额"
          />
        </el-form-item>
        <el-form-item label="操作原因">
          <el-input
            v-model="walletForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入设置余额的原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="walletDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="walletSaving" @click="handleSetWallet">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import ConfirmDialog from '../../components/common/ConfirmDialog.vue';
import { fetchUserDetail, banUser, unbanUser, setUserWallet } from '../../services/users.api';
import type { UserDetail, UserWallet } from '../../types/users';
import { formatDateTime, formatNumber } from '../../utils/format';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const billingLoading = ref(false);
const matchesLoading = ref(false);
const userInfo = ref<UserDetail | null>(null);
const activeTab = ref('basic');
const confirmRef = ref<InstanceType<typeof ConfirmDialog>>();

const billingLogs = ref<Array<{
  ID?: number;
  id?: number;
  Type?: string;
  type?: string;
  Amount?: number;
  amount?: number;
  BalanceAfter?: number;
  balanceAfter?: number;
  CreatedAt?: string;
  createdAt?: string;
}>>([]);

const matches = ref<Array<{
  MatchID?: string;
  matchId?: string;
  Result?: string;
  result?: string;
  Delta?: number;
  delta?: number;
  CreatedAt?: string;
  createdAt?: string;
}>>([]);

const agentPathStr = ref<string>('');
const walletInfo = ref<UserWallet | null>(null);
const walletDialogVisible = ref(false);
const walletSaving = ref(false);
const walletForm = ref({
  balanceAvailable: undefined as number | undefined,
  balanceFrozen: undefined as number | undefined,
  reason: '',
});

const parseAgentPath = (pathStr: string): number[] => {
  if (!pathStr || !pathStr.trim()) return [];
  try {
    // 假设 AgentPath 是逗号分隔的字符串，如 "1,2,3" 或 JSON 数组字符串
    if (pathStr.startsWith('[')) {
      return JSON.parse(pathStr);
    }
    return pathStr.split(',').map(id => Number(id.trim())).filter(id => !isNaN(id));
  } catch {
    return [];
  }
};

const loadUserDetail = async () => {
  const userId = Number(route.params.id);
  if (!userId) {
    ElMessage.error('用户ID无效');
    router.push('/users');
    return;
  }

  loading.value = true;
  try {
    const response = await fetchUserDetail(userId);
    const data = response.user || response; // 兼容两种格式
    userInfo.value = data;
    walletInfo.value = data.Wallet || data.wallet || null;
    billingLogs.value = data.billingLogs || [];
    matches.value = data.matches || [];
    // AgentPath 可能是 string 或 number[]，统一转换为 string
    if (data.AgentPath) {
      agentPathStr.value = typeof data.AgentPath === 'string' ? data.AgentPath : JSON.stringify(data.AgentPath);
    } else if (data.agentPath) {
      agentPathStr.value = typeof data.agentPath === 'string' ? data.agentPath : JSON.stringify(data.agentPath);
    } else {
      agentPathStr.value = '';
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载用户详情失败');
    router.push('/users');
  } finally {
    loading.value = false;
  }
};

const handleTabChange = (tabName: string) => {
  // 可以在这里加载对应 tab 的数据
  console.log('Tab changed to:', tabName);
};

const goBack = () => {
  router.push('/users');
};

const handleBan = async () => {
  if (!userInfo.value) return;
  
  const { confirmed, reason } = (await confirmRef.value?.open({
    title: '确认封禁用户',
    message: `确定要封禁用户「${userInfo.value.Nickname || userInfo.value.Phone}」吗？`,
    requireReason: true,
  })) || { confirmed: false };
  if (!confirmed || !reason) return;
  
  try {
    await banUser(userInfo.value.ID, reason);
    ElMessage.success('封禁成功');
    await loadUserDetail();
  } catch (error: any) {
    ElMessage.error(error.message || '封禁失败');
  }
};

const handleUnban = async () => {
  if (!userInfo.value) return;
  
  const { confirmed, reason } = (await confirmRef.value?.open({
    title: '确认解封用户',
    message: `确定要解封用户「${userInfo.value.Nickname || userInfo.value.Phone}」吗？`,
    requireReason: true,
  })) || { confirmed: false };
  if (!confirmed || !reason) return;
  
  try {
    await unbanUser(userInfo.value.ID, reason);
    ElMessage.success('解封成功');
    await loadUserDetail();
  } catch (error: any) {
    ElMessage.error(error.message || '解封失败');
  }
};

const showWalletDialog = () => {
  if (walletInfo.value) {
    walletForm.value.balanceAvailable = walletInfo.value.BalanceAvailable ?? walletInfo.value.balanceAvailable;
    walletForm.value.balanceFrozen = walletInfo.value.BalanceFrozen ?? walletInfo.value.balanceFrozen;
  } else {
    walletForm.value.balanceAvailable = 0;
    walletForm.value.balanceFrozen = 0;
  }
  walletDialogVisible.value = true;
};

const resetWalletForm = () => {
  walletForm.value = {
    balanceAvailable: undefined,
    balanceFrozen: undefined,
    reason: '',
  };
};

const handleSetWallet = async () => {
  if (!userInfo.value) return;
  
  if (walletForm.value.balanceAvailable === undefined && walletForm.value.balanceFrozen === undefined) {
    ElMessage.warning('请至少填写一个余额字段');
    return;
  }
  
  if (!walletForm.value.reason.trim()) {
    ElMessage.warning('请输入操作原因');
    return;
  }
  
  walletSaving.value = true;
  try {
    const payload: any = {};
    if (walletForm.value.balanceAvailable !== undefined) {
      payload.balanceAvailable = walletForm.value.balanceAvailable;
    }
    if (walletForm.value.balanceFrozen !== undefined) {
      payload.balanceFrozen = walletForm.value.balanceFrozen;
    }
    
    const result = await setUserWallet(userInfo.value.ID, payload);
    if (result?.wallet) {
      walletInfo.value = result.wallet;
    }
    ElMessage.success('设置成功');
    walletDialogVisible.value = false;
    await loadUserDetail();
  } catch (error: any) {
    ElMessage.error(error.message || '设置失败');
  } finally {
    walletSaving.value = false;
  }
};

onMounted(() => {
  loadUserDetail();
});
</script>

<style scoped>
.user-detail-page {
  padding: 16px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.user-info {
  margin-bottom: 24px;
}

.points-balance {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.detail-tabs {
  margin-top: 24px;
}

.tab-content {
  padding: 16px 0;
}

.agent-path {
  padding: 16px 0;
}

.positive {
  color: #67c23a;
}

.negative {
  color: #f56c6c;
}
</style>
