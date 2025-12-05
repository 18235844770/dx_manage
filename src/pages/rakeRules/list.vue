<template>
  <div class="rake-rule-page">
    <search-form v-model="query" :schema="searchSchema" @search="handleSearch">
      <template #actions>
        <el-button type="primary" @click="goCreate">新增规则</el-button>
      </template>
    </search-form>
    <el-card>
      <el-table :data="tableData" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="规则名" />
        <el-table-column label="类型" width="120">
          <template #default="{ row }">
            {{ typeText(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="sceneCount" label="绑定场次" width="120" />
        <el-table-column prop="effectiveAt" label="生效时间" width="180" />
        <el-table-column prop="remark" label="备注" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'enabled' ? 'success' : 'info'">
              {{ row.status === 'enabled' ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="goEdit(row.id)">
              编辑
            </el-button>
            <el-button type="info" link @click="copyRule(row.id)">
              复制
            </el-button>
            <el-button type="warning" link @click="toggleRule(row)">
              {{ row.status === 'enabled' ? '停用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next"
          :total="pagination.total"
          :current-page="pagination.page"
          :page-size="pagination.size"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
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
import { fetchRakeRules, toggleRakeRule } from '../../services/rules.api';
import type { RakeRule, RakeRuleQuery } from '../../types/rules';

const router = useRouter();
const loading = ref(false);
const tableData = ref<RakeRule[]>([]);
const pagination = reactive({ page: 1, size: 10, total: 0 });
const confirmRef = ref<InstanceType<typeof ConfirmDialog>>();

const query = ref<RakeRuleQuery>({
  type: undefined,
  status: undefined,
});

const searchSchema: SearchField[] = [
  {
    label: '类型',
    prop: 'type',
    component: 'select',
    options: [
      { label: '固定比例', value: 'ratio' },
      { label: '固定数值', value: 'fixed' },
      { label: '阶梯', value: 'ladder' },
    ],
    defaultValue: '',
  },
  {
    label: '状态',
    prop: 'status',
    component: 'select',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '停用', value: 'disabled' },
    ],
    defaultValue: '',
  },
];

const loadData = async () => {
  loading.value = true;
  try {
    const params = { ...query.value, page: pagination.page, size: pagination.size };
    const res = await fetchRakeRules(params);
    tableData.value = res.items;
    pagination.total = res.total;
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.page = 1;
  loadData();
};

const handlePageChange = (page: number) => {
  pagination.page = page;
  loadData();
};

const handleSizeChange = (size: number) => {
  pagination.size = size;
  pagination.page = 1;
  loadData();
};

const goCreate = () => router.push('/rake-rules/edit');
const goEdit = (id: number) => router.push(`/rake-rules/edit/${id}`);
const copyRule = (id: number) => router.push({ path: '/rake-rules/edit', query: { copyId: id } });

const toggleRule = async (rule: RakeRule) => {
  const { confirmed } = (await confirmRef.value?.open({
    title: rule.status === 'enabled' ? '停用规则' : '启用规则',
    message: `确认要${rule.status === 'enabled' ? '停用' : '启用'}规则「${rule.name}」吗？`,
    requireReason: rule.status === 'enabled',
  })) || { confirmed: false };
  if (!confirmed) return;
  await toggleRakeRule(rule.id, rule.status === 'enabled' ? 'disabled' : 'enabled');
  ElMessage.success('操作成功');
  loadData();
};

const typeText = (type: string) => {
  switch (type) {
    case 'ratio':
      return '固定比例';
    case 'fixed':
      return '固定数值';
    case 'ladder':
      return '阶梯';
    default:
      return type;
  }
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.rake-rule-page {
  padding: 16px;
}
.pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0;
}
</style>

