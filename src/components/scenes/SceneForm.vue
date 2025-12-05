<template>
  <el-form ref="formRef" :model="localModel" :rules="rules" label-width="140px">
    <el-card header="基础信息" class="mb-16">
      <el-form-item label="场次名称" prop="name">
        <el-input v-model="localModel.name" maxlength="50" show-word-limit />
      </el-form-item>
      <el-form-item label="座位人数" prop="seatCount">
        <el-input-number v-model="localModel.seatCount" :min="2" :max="10" />
      </el-form-item>
      <el-form-item label="状态">
        <el-switch
          v-model="localModel.status"
          active-value="enabled"
          inactive-value="disabled"
          active-text="启用"
          inactive-text="停用"
        />
      </el-form-item>
    </el-card>

    <el-card header="入场与底注" class="mb-16">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="最小入场" prop="minIn">
            <el-input-number v-model="localModel.minIn" :min="0" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最大入场" prop="maxIn">
            <el-input-number v-model="localModel.maxIn" :min="0" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="底注 base_pi" prop="basePi">
            <el-input-number v-model="localModel.basePi" :min="1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最小单位 min_unit_pi" prop="minUnitPi">
            <el-input-number v-model="localModel.minUnitPi" :min="1" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-card>

    <el-card header="规则配置" class="mb-16">
      <el-form-item label="芒果模式" prop="mangoEnabled">
        <el-switch v-model="localModel.mangoEnabled" />
      </el-form-item>
      <el-form-item label="啵啵模式" prop="boboEnabled">
        <el-switch v-model="localModel.boboEnabled" />
      </el-form-item>
      <el-form-item label="距离阈值(m)" prop="distanceThresholdM">
        <el-input-number v-model="localModel.distanceThresholdM" :min="0" />
      </el-form-item>
      <el-form-item label="抽成规则" prop="rakeRuleId">
        <el-select v-model="localModel.rakeRuleId" placeholder="请选择抽成规则">
          <el-option
            v-for="option in rakeOptions"
            :key="option.id"
            :label="option.name"
            :value="option.id"
          />
        </el-select>
      </el-form-item>
    </el-card>
  </el-form>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import type { SceneFormModel, RakeRuleOption } from '../../types/scenes';

const props = defineProps<{
  modelValue: SceneFormModel;
  rakeOptions: RakeRuleOption[];
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: SceneFormModel): void;
}>();

const formRef = ref<FormInstance>();
const localModel = reactive<SceneFormModel>({ ...props.modelValue });

watch(
  () => props.modelValue,
  (val) => {
    if (!val) return;
    Object.assign(localModel, val);
  },
  { deep: true }
);

watch(
  localModel,
  (val) => {
    emit('update:modelValue', { ...val });
  },
  { deep: true }
);

watch(
  () => localModel.basePi,
  (val) => {
    if (localModel.minUnitPi < val) {
      localModel.minUnitPi = val;
    }
  }
);

const rules: FormRules = {
  name: [{ required: true, message: '请输入场次名称', trigger: 'blur' }],
  seatCount: [{ required: true, message: '请输入座位人数', trigger: 'change' }],
  minIn: [
    { required: true, message: '请输入最小入场值', trigger: 'change' },
    {
      validator: (_, value, callback) => {
        if (value >= localModel.maxIn) {
          callback(new Error('最小入场需小于最大入场'));
        } else {
          callback();
        }
      },
      trigger: 'change',
    },
  ],
  maxIn: [
    { required: true, message: '请输入最大入场值', trigger: 'change' },
    {
      validator: (_, value, callback) => {
        if (value <= localModel.minIn) {
          callback(new Error('最大入场需大于最小入场'));
        } else {
          callback();
        }
      },
      trigger: 'change',
    },
  ],
  basePi: [{ required: true, message: '请输入底注', trigger: 'change' }],
  minUnitPi: [
    { required: true, message: '请输入最小单位', trigger: 'change' },
    {
      validator: (_, value, callback) => {
        if (value < localModel.basePi) {
          callback(new Error('最小单位默认不小于底注'));
        } else {
          callback();
        }
      },
      trigger: 'change',
    },
  ],
  rakeRuleId: [{ required: true, message: '请选择抽成规则', trigger: 'change' }],
};

const validate = async () => {
  await formRef.value?.validate();
  return { ...localModel };
};

defineExpose({ validate });
</script>

<style scoped>
.mb-16 {
  margin-bottom: 16px;
}
</style>

