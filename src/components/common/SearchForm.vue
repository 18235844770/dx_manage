<template>
  <el-form :model="localModel" label-width="100px" inline class="search-form">
    <template v-for="field in schema" :key="field.prop">
      <el-form-item :label="field.label">
        <component
          :is="getComponent(field)"
          v-model="localModel[field.prop]"
          v-bind="field.attrs"
          :placeholder="field.attrs?.placeholder || `请输入${field.label}`"
        >
          <template v-if="field.component === 'select'" v-for="option in field.options" :key="option.value">
            <el-option :label="option.label" :value="option.value" />
          </template>
        </component>
      </el-form-item>
    </template>
    <el-form-item>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
      <slot name="actions" />
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';

export interface SearchField {
  label: string;
  prop: string;
  component?: 'input' | 'select';
  options?: Array<{ label: string; value: any }>;
  defaultValue?: any;
  attrs?: Record<string, any>;
}

const props = defineProps<{
  schema: SearchField[];
  modelValue?: Record<string, any>;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: Record<string, any>): void;
  (e: 'search', value: Record<string, any>): void;
}>();

const localModel = reactive<Record<string, any>>(
  props.modelValue ? { ...props.modelValue } : buildDefaultModel(props.schema)
);

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      Object.assign(localModel, val);
    }
  }
);

watch(
  localModel,
  (val) => {
    emit('update:modelValue', { ...val });
  },
  { deep: true }
);

const getComponent = computed(() => {
  return (field: SearchField) => {
    if (field.component === 'select') return 'el-select';
    return 'el-input';
  };
});

const handleSearch = () => {
  emit('search', cleanupModel(localModel));
};

const handleReset = () => {
  const defaults = buildDefaultModel(props.schema);
  Object.keys(localModel).forEach((key) => delete localModel[key]);
  Object.assign(localModel, defaults);
  emit('search', cleanupModel(localModel));
};

function buildDefaultModel(schema: SearchField[]) {
  return schema.reduce<Record<string, any>>((acc, field) => {
    acc[field.prop] = field.defaultValue ?? '';
    return acc;
  }, {});
}

function cleanupModel(payload: Record<string, any>) {
  const result: Record<string, any> = {};
  Object.keys(payload).forEach((key) => {
    const value = payload[key];
    if (value !== '' && value !== undefined && value !== null) {
      result[key] = value;
    }
  });
  return result;
}
</script>

<style scoped>
.search-form {
  margin-bottom: 16px;
}
</style>

