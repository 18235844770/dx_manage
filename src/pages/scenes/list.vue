<template>
  <div class="scene-list-page">
    <search-form v-model="query" :schema="searchSchema" @search="handleSearch">
      <template #actions>
        <el-button type="primary" @click="goCreate">
          新增场次
        </el-button>
      </template>
    </search-form>

    <el-card>
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="seatCount" label="人数" width="80" />
        <el-table-column label="入场" width="160">
          <template #default="{ row }">
            {{ row.minIn }} ~ {{ row.maxIn }}
          </template>
        </el-table-column>
        <el-table-column label="底注/单位" width="160">
          <template #default="{ row }">
            {{ row.basePi }} / {{ row.minUnitPi }}
          </template>
        </el-table-column>
        <el-table-column label="芒果/啵啵" width="140">
          <template #default="{ row }">
            <el-tag size="small" type="success" v-if="row.mangoEnabled">芒果</el-tag>
            <el-tag size="small" type="info" v-if="row.boboEnabled">啵啵</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="distanceThresholdM" label="距离阈值(m)" width="120" />
        <el-table-column prop="rakeRuleName" label="抽成规则" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'enabled' ? 'success' : 'info'">
              {{ row.status === 'enabled' ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="goEdit(row.id)" v-perm="'scene:edit'">编辑</el-button>
            <el-button type="info" link @click="copyScene(row.id)" v-perm="'scene:edit'">
              复制
            </el-button>
            <el-button type="warning" link @click="toggleStatus(row)" v-perm="'scene:edit'">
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
          :page-size="pagination.size"
          :current-page="pagination.page"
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
import { fetchScenes, updateSceneStatus } from '../../services/scenes.api';
import type { Scene, SceneQuery } from '../../types/scenes';

const router = useRouter();
const loading = ref(false);
const tableData = ref<Scene[]>([]);
const pagination = reactive({ page: 1, size: 10, total: 0 });
const confirmRef = ref<InstanceType<typeof ConfirmDialog>>();

const query = ref<SceneQuery>({
  name: '',
  status: undefined,
});

const searchSchema: SearchField[] = [
  { label: '场次名称', prop: 'name', component: 'input', defaultValue: '' },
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
    const res = await fetchScenes(params);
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

const handleSizeChange = (size: number) => {
  pagination.size = size;
  pagination.page = 1;
  loadData();
};

const handlePageChange = (page: number) => {
  pagination.page = page;
  loadData();
};

const goCreate = () => {
  router.push('/scenes/edit');
};

const goEdit = (id: number) => {
  router.push(`/scenes/edit/${id}`);
};

const copyScene = (id: number) => {
  router.push({ path: '/scenes/edit', query: { copyId: id } });
};

const toggleStatus = async (scene: Scene) => {
  const { confirmed } = (await confirmRef.value?.open({
    title: scene.status === 'enabled' ? '确认停用场次' : '确认启用场次',
    message: `场次「${scene.name}」将被${scene.status === 'enabled' ? '停用' : '启用'}`,
    requireReason: scene.status === 'enabled',
  })) || { confirmed: false };
  if (!confirmed) return;
  await updateSceneStatus(scene.id, scene.status === 'enabled' ? 'disabled' : 'enabled');
  ElMessage.success('操作成功');
  loadData();
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.scene-list-page {
  padding: 16px;
}
.pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0;
}
</style>

