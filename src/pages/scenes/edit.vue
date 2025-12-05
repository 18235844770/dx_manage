<template>
  <div class="scene-edit-page" v-loading="loading">
    <el-page-header @back="goBack" :content="pageTitle" />
    <scene-form v-model="formModel" :rake-options="rakeOptions" ref="sceneFormRef" />
    <div class="actions">
      <el-button @click="goBack">取消</el-button>
      <el-button type="primary" :loading="saving" @click="handleSave">
        保存
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import SceneForm from '../../components/scenes/SceneForm.vue';
import { createScene, fetchSceneDetail, updateScene } from '../../services/scenes.api';
import { fetchRakeRules } from '../../services/rules.api';
import type { SceneFormModel, RakeRuleOption } from '../../types/scenes';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const rakeOptions = ref<RakeRuleOption[]>([]);
const sceneFormRef = ref<InstanceType<typeof SceneForm>>();

const createDefaultFormModel = (): SceneFormModel => ({
  name: '',
  seatCount: 4,
  minIn: 0,
  maxIn: 0,
  basePi: 1,
  minUnitPi: 1,
  mangoEnabled: false,
  boboEnabled: false,
  distanceThresholdM: 0,
  rakeRuleId: null,
  status: 'enabled',
});

const formModel = reactive<SceneFormModel>(createDefaultFormModel());
const resetForm = () => {
  Object.assign(formModel, createDefaultFormModel());
};

const resolveNumericId = (value: unknown): number | undefined => {
  if (Array.isArray(value)) {
    return resolveNumericId(value[0]);
  }
  if (typeof value === 'number' && !Number.isNaN(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? undefined : parsed;
  }
  return undefined;
};

const currentId = computed(() => resolveNumericId(route.params.id));
const copyId = computed(() => resolveNumericId(route.query.copyId));
const pageTitle = computed(() => {
  if (currentId.value !== undefined) return '编辑场次';
  if (copyId.value !== undefined) return '复制场次';
  return '新增场次';
});

const loadOptions = async () => {
  const res = await fetchRakeRules({ page: 1, size: 200, status: 'enabled' });
  const items = Array.isArray(res.items) ? res.items : [];
  rakeOptions.value = items
    .map((rule: any) => {
      const rawId = rule?.id ?? rule?.ID;
      const id = typeof rawId === 'number' ? rawId : Number(rawId);
      if (!Number.isFinite(id)) return null;
      const name = rule?.name ?? rule?.Name ?? rule?.Type ?? `规则#${id}`;
      return { id, name };
    })
    .filter(Boolean) as RakeRuleOption[];
};

const loadDetail = async () => {
  const id = currentId.value ?? copyId.value;
  if (id === undefined) {
    resetForm();
    return;
  }
  loading.value = true;
  try {
    const detail = await fetchSceneDetail(id);
    Object.assign(formModel, {
      name: detail.name,
      seatCount: detail.seatCount,
      minIn: detail.minIn,
      maxIn: detail.maxIn,
      basePi: detail.basePi,
      minUnitPi: detail.minUnitPi,
      mangoEnabled: detail.mangoEnabled,
      boboEnabled: detail.boboEnabled,
      distanceThresholdM: detail.distanceThresholdM,
      rakeRuleId: detail.rakeRuleId,
      status: copyId.value !== undefined ? 'disabled' : detail.status,
    });
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  const payload = await sceneFormRef.value?.validate();
  if (!payload) return;
  saving.value = true;
  try {
    if (currentId.value !== undefined) {
      await updateScene(currentId.value, payload);
    } else {
      await createScene(payload);
    }
    ElMessage.success('保存成功');
    router.push('/scenes');
  } finally {
    saving.value = false;
  }
};

const goBack = () => {
  router.back();
};

onMounted(async () => {
  await loadOptions();
  await loadDetail();
});

watch([currentId, copyId], () => {
  loadDetail();
});
</script>

<style scoped>
.scene-edit-page {
  padding: 16px;
}
.actions {
  text-align: right;
  margin-top: 16px;
}
</style>

