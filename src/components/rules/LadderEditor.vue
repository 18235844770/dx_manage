<template>
  <div class="ladder-editor">
    <el-table :data="steps" border style="width: 100%">
      <el-table-column label="起始 (from)" width="150">
        <template #default="{ row }">
          <el-input-number v-model="row.from" :min="0" :step="1" />
        </template>
      </el-table-column>
      <el-table-column label="结束 (to)" width="150">
        <template #default="{ row }">
          <el-input-number v-model="row.to" :min="0" :step="1" />
        </template>
      </el-table-column>
      <el-table-column label="抽成比例 (ratio)">
        <template #default="{ row }">
          <el-input-number v-model="row.ratio" :min="0" :max="1" :step="0.01" />
        </template>
      </el-table-column>
      <el-table-column width="80">
        <template #default="{ $index }">
          <el-button type="danger" text @click="removeStep($index)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-button class="mt-12" type="primary" plain @click="addStep">新增阶梯</el-button>
    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { LadderStep } from '../../types/rules';

const props = defineProps<{
  modelValue: LadderStep[];
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: LadderStep[]): void;
  (e: 'validity-change', value: { valid: boolean; error?: string }): void;
}>();

const steps = ref<LadderStep[]>(props.modelValue?.length ? [...props.modelValue] : []);
const errorMessage = ref('');

watch(
  () => props.modelValue,
  (val) => {
    steps.value = val?.length ? [...val] : [];
  }
);

watch(
  steps,
  (val) => {
    emit('update:modelValue', val);
    validate(val);
  },
  { deep: true }
);

const addStep = () => {
  steps.value.push({ from: 0, to: 0, ratio: 0 });
};

const removeStep = (index: number) => {
  steps.value.splice(index, 1);
};

const validate = (ladder: LadderStep[]) => {
  if (!ladder.length) {
    errorMessage.value = '至少需要一个阶梯配置';
    emit('validity-change', { valid: false, error: errorMessage.value });
    return;
  }
  const sorted = [...ladder].sort((a, b) => a.from - b.from);
  for (let i = 0; i < sorted.length; i++) {
    const step = sorted[i];
    if (step.from >= step.to) {
      errorMessage.value = `阶梯${i + 1}：from 必须小于 to`;
      emit('validity-change', { valid: false, error: errorMessage.value });
      return;
    }
    if (step.ratio < 0 || step.ratio > 1) {
      errorMessage.value = `阶梯${i + 1}：ratio 必须在 0~1 之间`;
      emit('validity-change', { valid: false, error: errorMessage.value });
      return;
    }
    if (i > 0 && sorted[i - 1].to > step.from) {
      errorMessage.value = `阶梯${i} 与 ${i + 1} 区间重叠`;
      emit('validity-change', { valid: false, error: errorMessage.value });
      return;
    }
  }
  errorMessage.value = '';
  emit('validity-change', { valid: true });
};

const isValid = computed(() => !errorMessage.value);

defineExpose({ isValid });
</script>

<style scoped>
.mt-12 {
  margin-top: 12px;
}
.error {
  color: #f56c6c;
  margin-top: 8px;
}
</style>

