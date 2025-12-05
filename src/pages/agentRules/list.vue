<template>
  <div class="agent-rule-list-page">
    <el-card>
      <template #header>
        <div class="header">
          <span>代理分润规则</span>
          <el-button type="primary" @click="goEdit">
            新增规则
          </el-button>
        </div>
      </template>

      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="ID" label="规则ID" width="100">
          <template #default="{ row }">
            {{ row.ID || row.id }}
          </template>
        </el-table-column>
        <el-table-column prop="MaxLevel" label="最大层级" width="120">
          <template #default="{ row }">
            {{ row.MaxLevel || row.maxLevel }}
          </template>
        </el-table-column>
        <el-table-column label="层级分润比例" min-width="300">
          <template #default="{ row }">
            <div class="level-ratios">
              <el-tag
                v-for="(ratio, key) in getLevelRatios(row)"
                :key="key"
                size="small"
                style="margin-right: 8px; margin-bottom: 4px;"
              >
                {{ key }}: {{ formatPercent(ratio) }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="BasePlatformRatio" label="平台保留比例" width="150" align="center">
          <template #default="{ row }">
            {{ formatPercent(row.BasePlatformRatio ?? row.basePlatformRatio ?? 0) }}
          </template>
        </el-table-column>
        <el-table-column prop="CreatedAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.CreatedAt || row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="UpdatedAt" label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.UpdatedAt || row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="goEdit(row.ID || row.id)">
              编辑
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

  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { fetchAgentRules } from '../../services/rules.api';
import type { AgentRuleRecord } from '../../types/rules';
import { formatDateTime, formatPercent } from '../../utils/format';

const router = useRouter();
const loading = ref(false);
const tableData = ref<AgentRuleRecord[]>([]);
const pagination = reactive({ page: 1, size: 20, total: 0 });

const getLevelRatios = (row: any): Record<string, number> => {
  return row.LevelRatiosJson || row.levelRatiosJson || {};
};

const loadData = async () => {
  loading.value = true;
  try {
    const res = await fetchAgentRules({
      page: pagination.page,
      size: pagination.size,
    });
    tableData.value = res.items;
    pagination.total = res.total;
  } catch (error: any) {
    ElMessage.error(error.message || '加载代理规则列表失败');
  } finally {
    loading.value = false;
  }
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

const goEdit = (id?: number) => {
  if (id) {
    router.push(`/agent-rules/edit/${id}`);
  } else {
    router.push('/agent-rules/edit');
  }
};


onMounted(() => {
  loadData();
});
</script>

<style scoped>
.agent-rule-list-page {
  padding: 16px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.level-ratios {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0;
}
</style>

