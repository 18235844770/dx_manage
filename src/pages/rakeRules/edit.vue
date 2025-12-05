<template>
  <div class="rake-edit-page" v-loading="loading">
    <el-page-header @back="goBack" :content="pageTitle" />
    <el-form ref="formRef" :model="formModel" :rules="rules" label-width="140px">
      <el-card class="mb-16" header="基础信息">
        <el-form-item label="规则名称" prop="name">
          <el-input v-model="formModel.name" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="formModel.type">
            <el-radio-button label="ratio">固定比例</el-radio-button>
            <el-radio-button label="fixed">固定数值</el-radio-button>
            <el-radio-button label="ladder">阶梯</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="生效时间" prop="effectiveAt">
          <el-date-picker
            v-model="formModel.effectiveAt"
            type="datetime"
            placeholder="选择生效时间"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="formModel.status"
            active-value="enabled"
            inactive-value="disabled"
            active-text="启用"
            inactive-text="停用"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formModel.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-card>

      <el-card class="mb-16" header="配置内容">
        <template v-if="formModel.type === 'ratio'">
          <el-form-item label="抽成比例" prop="configJson.ratio">
            <el-input-number v-model="formModel.configJson.ratio" :min="0" :max="1" :step="0.01" />
          </el-form-item>
          <el-form-item label="最小抽成">
            <el-input-number v-model="formModel.configJson.min" :min="0" />
          </el-form-item>
          <el-form-item label="最大抽成">
            <el-input-number v-model="formModel.configJson.max" :min="0" />
          </el-form-item>
        </template>
        <template v-else-if="formModel.type === 'fixed'">
          <el-form-item label="固定数值" prop="configJson.fixedPoints">
            <el-input-number v-model="formModel.configJson.fixedPoints" :min="0" />
          </el-form-item>
          <el-form-item label="最小抽成">
            <el-input-number v-model="formModel.configJson.min" :min="0" />
          </el-form-item>
          <el-form-item label="最大抽成">
            <el-input-number v-model="formModel.configJson.max" :min="0" />
          </el-form-item>
        </template>
        <template v-else>
          <ladder-editor v-model="ladderSteps" @validity-change="handleLadderValidity" />
        </template>
      </el-card>
    </el-form>
    <div class="actions">
      <el-button @click="goBack">取消</el-button>
      <el-button type="primary" :loading="saving" @click="handleSave">
        保存
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import LadderEditor from '../../components/rules/LadderEditor.vue';
import {
  createRakeRule,
  fetchRakeRuleDetail,
  updateRakeRule,
} from '../../services/rules.api';
import type { LadderStep, RakeRuleFormModel } from '../../types/rules';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const ladderValid = ref(true);
const formRef = ref<FormInstance>();
const formModel = reactive<RakeRuleFormModel>({
  name: '',
  type: 'ratio',
  remark: '',
  status: 'enabled',
  configJson: {
    ratio: 0.1,
    min: 0,
    max: 0,
    fixedPoints: 0,
    ladder: [],
  },
  effectiveAt: '',
});

const ladderSteps = computed<LadderStep[]>({
  get() {
    return formModel.configJson.ladder || (formModel.configJson.ladder = []);
  },
  set(value) {
    formModel.configJson.ladder = value;
  },
});

const currentId = computed(() => route.params.id);
const pageTitle = computed(() => (currentId.value ? '编辑抽成规则' : '新增抽成规则'));

const rules: FormRules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  'configJson.ratio': [
    {
      validator: (_, value, callback) => {
        if (formModel.type === 'ratio' && (value === undefined || value === null)) {
          callback(new Error('请输入比例'));
        } else if (value < 0 || value > 1) {
          callback(new Error('比例需在 0-1 之间'));
        } else {
          callback();
        }
      },
      trigger: 'change',
    },
  ],
  'configJson.fixedPoints': [
    {
      validator: (_, value, callback) => {
        if (formModel.type === 'fixed' && (value === undefined || value === null)) {
          callback(new Error('请输入固定抽成值'));
        } else {
          callback();
        }
      },
      trigger: 'change',
    },
  ],
};

const handleLadderValidity = (payload: { valid: boolean }) => {
  ladderValid.value = payload.valid;
};

const loadDetail = async () => {
  const id = currentId.value || route.query.copyId;
  if (!id) return;
  loading.value = true;
  try {
    const detail = await fetchRakeRuleDetail(Number(id));
    const config = detail.configJson || (detail as { config?: RakeRuleFormModel['configJson'] }).config || {};
    Object.assign(formModel, {
      name: detail.name,
      type: detail.type,
      remark: detail.remark,
      status: route.query.copyId ? 'disabled' : detail.status,
      configJson: { ...config, ladder: config.ladder || [] },
      effectiveAt: detail.effectiveAt,
    });
  } finally {
    loading.value = false;
  }
};

const handleSave = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return;
    if (formModel.type === 'ladder' && !ladderValid.value) {
      ElMessage.error('阶梯配置不合法');
      return;
    }
    saving.value = true;
    try {
      const payload: RakeRuleFormModel = {
        name: formModel.name,
        type: formModel.type,
        remark: formModel.remark,
        status: formModel.status,
        configJson: { ...formModel.configJson },
        effectiveAt: formModel.effectiveAt,
      };
      if (currentId.value) {
        await updateRakeRule(Number(currentId.value), payload);
      } else {
        await createRakeRule(payload);
      }
      ElMessage.success('保存成功');
      router.push('/rake-rules');
    } finally {
      saving.value = false;
    }
  });
};

const goBack = () => router.back();

onMounted(() => {
  loadDetail();
});
</script>

<style scoped>
.rake-edit-page {
  padding: 16px;
}
.mb-16 {
  margin-bottom: 16px;
}
.actions {
  text-align: right;
  margin-top: 16px;
}
</style>

