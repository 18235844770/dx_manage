<template>
  <div class="user-list-page">
    <search-form v-model="query" :schema="searchSchema" @search="handleSearch">
    </search-form>

    <el-card>
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="ID" label="用户ID" width="100" />
        <el-table-column prop="Phone" label="手机号" width="140" />
        <el-table-column prop="Nickname" label="昵称" width="120" />
        <el-table-column label="可用余额" width="120" align="right">
          <template #default="{ row }">
            {{ formatNumber(getWalletBalance(row, 'available'), 0) }}
          </template>
        </el-table-column>
        <el-table-column label="总余额" width="120" align="right">
          <template #default="{ row }">
            <span class="points-balance">
              {{ formatNumber(getWalletBalance(row, 'total'), 0) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="InviteCode" label="邀请码" width="120" />
        <el-table-column prop="BindAgentID" label="绑定代理" width="120">
          <template #default="{ row }">
            {{ row.BindAgentID || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.Status === 'normal' ? 'success' : 'danger'">
              {{ row.Status === 'normal' ? '正常' : '已封禁' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="CreatedAt" label="注册时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.CreatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="goDetail(row.ID)">
              查看详情
            </el-button>
            <el-button
              v-if="row.Status === 'normal'"
              type="danger"
              link
              @click="handleBan(row)"
            >
              封禁
            </el-button>
            <el-button
              v-else
              type="success"
              link
              @click="handleUnban(row)"
            >
              解封
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next"
          :total="pagination.total"
          :page-size="pagination.size"
          :current-page="pagination.page"
          :page-sizes="[10, 20, 50, 100]"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <confirm-dialog ref="confirmRef" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import SearchForm, { type SearchField } from '../../components/common/SearchForm.vue';
import ConfirmDialog from '../../components/common/ConfirmDialog.vue';
import { fetchUsers, banUser, unbanUser } from '../../services/users.api';
import type { User, UserQuery, UserStatus } from '../../types/users';
import { formatDateTime, formatNumber } from '../../utils/format';

const router = useRouter();
const loading = ref(false);
const tableData = ref<User[]>([]);
const pagination = reactive({ page: 1, size: 20, total: 0 });
const confirmRef = ref<InstanceType<typeof ConfirmDialog>>();

const query = ref<{
  phone: string;
  inviteCode: string;
  agentId: string | number | undefined;
  status: UserStatus | undefined;
}>({
  phone: '',
  inviteCode: '',
  agentId: '',
  status: undefined,
});

const searchSchema: SearchField[] = [
  { label: '手机号', prop: 'phone', component: 'input', defaultValue: '', attrs: { placeholder: '请输入手机号' } },
  { label: '邀请码', prop: 'inviteCode', component: 'input', defaultValue: '', attrs: { placeholder: '请输入邀请码' } },
  {
    label: '代理ID',
    prop: 'agentId',
    component: 'input',
    defaultValue: '',
    attrs: { placeholder: '请输入代理ID', type: 'number' },
  },
  {
    label: '状态',
    prop: 'status',
    component: 'select',
    options: [
      { label: '全部', value: undefined },
      { label: '正常', value: 'normal' },
      { label: '已封禁', value: 'banned' },
    ],
    defaultValue: undefined,
  },
];

const loadData = async () => {
  loading.value = true;
  try {
    const params: UserQuery = {
      page: pagination.page,
      size: pagination.size,
    };
    
    // 处理查询参数
    if (query.value.phone && query.value.phone.trim()) {
      params.phone = query.value.phone.trim();
    }
    if (query.value.inviteCode && query.value.inviteCode.trim()) {
      params.inviteCode = query.value.inviteCode.trim();
    }
    if (query.value.agentId) {
      const agentId = Number(query.value.agentId);
      if (!isNaN(agentId)) {
        params.agentId = agentId;
      }
    }
    if (query.value.status) {
      params.status = query.value.status;
    }
    
    const res = await fetchUsers(params);
    tableData.value = res.items;
    pagination.total = res.total;
  } catch (error: any) {
    ElMessage.error(error.message || '加载用户列表失败');
  } finally {
    loading.value = false;
  }
};

const getWalletBalance = (row: any, type: 'available' | 'total'): number => {
  const wallet = row.Wallet || row.wallet;
  if (!wallet) return 0;
  if (type === 'available') {
    return wallet.BalanceAvailable ?? wallet.balanceAvailable ?? 0;
  }
  return wallet.BalanceTotal ?? wallet.balanceTotal ?? 0;
};

const handleSearch = () => {
  pagination.page = 1;
  loadData();
};

const handleSizeChange = (size: number) => {
  pagination.size = size;
  pagination.page = 1;
  loadData();
};

const handlePageChange = (page: number) => {
  pagination.page = page;
  loadData();
};

const goDetail = (id: number) => {
  router.push(`/users/${id}`);
};

const handleBan = async (user: User) => {
  const { confirmed, reason } = (await confirmRef.value?.open({
    title: '确认封禁用户',
    message: `确定要封禁用户「${user.Nickname || user.Phone}」吗？`,
    requireReason: true,
  })) || { confirmed: false };
  if (!confirmed || !reason) return;
  
  try {
    await banUser(user.ID, reason);
    ElMessage.success('封禁成功');
    loadData();
  } catch (error: any) {
    ElMessage.error(error.message || '封禁失败');
  }
};

const handleUnban = async (user: User) => {
  const { confirmed, reason } = (await confirmRef.value?.open({
    title: '确认解封用户',
    message: `确定要解封用户「${user.Nickname || user.Phone}」吗？`,
    requireReason: true,
  })) || { confirmed: false };
  if (!confirmed || !reason) return;
  
  try {
    await unbanUser(user.ID, reason);
    ElMessage.success('解封成功');
    loadData();
  } catch (error: any) {
    ElMessage.error(error.message || '解封失败');
  }
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.user-list-page {
  padding: 16px;
}
.pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0;
}
.points-balance {
  font-weight: bold;
  color: #409eff;
}
</style>
