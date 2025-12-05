<template>
  <div class="agent-rule-page" v-loading="loading">
    <el-page-header @back="goBack" content="代理规则配置" />

    <el-card class="mb-16" header="层级配置">
      <el-form label-width="120px">
        <el-form-item label="最大层级">
          <el-input-number v-model="config.maxLevel" :min="1" :max="10" @change="syncLevelLength" />
        </el-form-item>
        <el-form-item label="平台保留比例">
          <el-input-number
            v-model="config.basePlatformRatio"
            :min="0"
            :max="1"
            :step="0.01"
            :precision="2"
          />
        </el-form-item>
      </el-form>
      <el-table :data="levelRows" border>
        <el-table-column prop="level" label="层级" width="100" />
        <el-table-column label="分润比例 (0~1)">
          <template #default="{ $index }">
            <el-input-number
              v-model="config.levelRatios[$index]"
              :min="0"
              :max="1"
              :step="0.01"
            />
          </template>
        </el-table-column>
      </el-table>
      <p class="tips">
        各层级合计 ≤ {{ ratioLimit.toFixed(2) }}（平台保留 {{ (config.basePlatformRatio * 100).toFixed(2) }}%），当前：
        {{ sumRatio.toFixed(2) }}
      </p>
      <el-alert
        v-if="sumRatio > ratioLimit"
        type="error"
        show-icon
        title="分润比例总和超出限制"
        class="mt-12"
      />
    </el-card>

    <el-card class="mb-16" header="JSON 编辑">
      <json-editor
        v-model="jsonModel"
        :schema="agentRuleSchema"
        @validity-change="handleJsonValidity"
        :height="'240px'"
      />
    </el-card>

    <el-card class="mb-16" header="分润示例">
      <div class="preview-control">
        <span>示例总抽成（PI）:</span>
        <el-input-number v-model="previewAmount" :min="100" :step="100" />
      </div>
      <el-table :data="previewRows" style="margin-top: 12px">
        <el-table-column prop="level" label="层级" width="120" />
        <el-table-column prop="ratio" label="比例">
          <template #default="{ row }">
            {{ (row.ratio * 100).toFixed(2) }}%
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="分润 PI">
          <template #default="{ row }">
            {{ row.amount.toFixed(2) }}
          </template>
        </el-table-column>
      </el-table>
      <p class="tips">
        平台保留（{{ (config.basePlatformRatio * 100).toFixed(2) }}%）：{{ platformShare.toFixed(2) }} PI
      </p>
    </el-card>

    <div class="actions">
      <el-button @click="goBack">取消</el-button>
      <el-button type="primary" :loading="saving" @click="handleSave" v-perm="'agent:edit'">
        保存
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import JsonEditor from '../../components/common/JsonEditor.vue';
import { createAgentRule, fetchAgentRules, updateAgentRule } from '../../services/rules.api';
import type { AgentRulePayload } from '../../types/rules';
import { validateSchema } from '../../utils/schema';

interface AgentRuleFormModel {
  id?: number;
  maxLevel: number;
  levelRatios: number[];
  basePlatformRatio: number;
}

const toLevelRatioJson = (ratios: number[], maxLevel: number) => {
  const payload: Record<string, number> = {};
  for (let i = 0; i < maxLevel; i++) {
    const key = `L${i + 1}`;
    payload[key] = Number(ratios[i] ?? 0);
  }
  return payload;
};

const fromLevelRatioJson = (source: Record<string, number> | undefined, maxLevel: number) => {
  const result: number[] = [];
  for (let i = 0; i < maxLevel; i++) {
    const key = `L${i + 1}`;
    result[i] = Number(source?.[key] ?? 0);
  }
  return result;
};

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const jsonValid = ref(true);
const previewAmount = ref(1000);

const config = reactive<AgentRuleFormModel>({
  id: undefined,
  maxLevel: 3,
  levelRatios: [0.2, 0.1, 0.05],
  basePlatformRatio: 0.45,
});

const buildPayloadFromConfig = (): AgentRulePayload => ({
  maxLevel: config.maxLevel,
  basePlatformRatio: config.basePlatformRatio,
  levelRatiosJson: toLevelRatioJson(config.levelRatios, config.maxLevel),
});

const jsonModel = ref<AgentRulePayload>(buildPayloadFromConfig());
const syncingFromJson = ref(false);
const syncingFromForm = ref(false);

const agentRuleSchema = {
  type: 'object',
  required: ['maxLevel', 'basePlatformRatio', 'levelRatiosJson'],
  properties: {
    maxLevel: { type: 'integer', minimum: 1, maximum: 10 },
    basePlatformRatio: { type: 'number', minimum: 0, maximum: 1 },
    levelRatiosJson: {
      type: 'object',
      minProperties: 1,
      patternProperties: {
        '^L\\d+$': { type: 'number', minimum: 0, maximum: 1 },
      },
    },
  },
};

const syncLevelLength = () => {
  if (config.levelRatios.length < config.maxLevel) {
    const diff = config.maxLevel - config.levelRatios.length;
    for (let i = 0; i < diff; i++) {
      config.levelRatios.push(0);
    }
  } else if (config.levelRatios.length > config.maxLevel) {
    config.levelRatios.splice(config.maxLevel);
  }
};

const ratioLimit = computed(() =>
  Math.max(1 - (Number(config.basePlatformRatio) || 0), 0)
);

const sumRatio = computed(() =>
  config.levelRatios.reduce((sum, ratio) => sum + (Number(ratio) || 0), 0)
);

const levelRows = computed(() =>
  Array.from({ length: config.maxLevel }).map((_, index) => ({
    level: `L${index + 1}`,
    ratio: config.levelRatios[index] || 0,
  }))
);

watch(
  () => ({
    maxLevel: config.maxLevel,
    basePlatformRatio: config.basePlatformRatio,
    levelRatios: [...config.levelRatios],
  }),
  () => {
    if (syncingFromJson.value) return;
    syncingFromForm.value = true;
    jsonModel.value = buildPayloadFromConfig();
    syncingFromForm.value = false;
  },
  { deep: true }
);

watch(
  jsonModel,
  (val) => {
    if (!val || syncingFromForm.value) return;
    syncingFromJson.value = true;
    if (typeof val.maxLevel === 'number') {
      config.maxLevel = val.maxLevel;
    }
    if (typeof val.basePlatformRatio === 'number') {
      config.basePlatformRatio = val.basePlatformRatio;
    }
    config.levelRatios = fromLevelRatioJson(val.levelRatiosJson, config.maxLevel);
    syncLevelLength();
    syncingFromJson.value = false;
  },
  { deep: true }
);

const handleJsonValidity = ({ valid }: { valid: boolean }) => {
  jsonValid.value = valid;
};

const previewRows = computed(() =>
  levelRows.value.map((row) => ({
    ...row,
    amount: previewAmount.value * row.ratio,
  }))
);

const platformShare = computed(
  () => previewAmount.value * (Number(config.basePlatformRatio) || 0)
);

const loadConfig = async () => {
  loading.value = true;
  try {
    const ruleId = route.params.id ? Number(route.params.id) : undefined;
    
    if (ruleId) {
      // 编辑模式：获取指定规则
      const result = await fetchAgentRules({ page: 1, size: 100 });
      const rule = result.items?.find((r: any) => (r.ID || r.id) === ruleId);
      if (rule) {
        config.id = rule.ID || rule.id;
        config.maxLevel = (rule.MaxLevel || rule.maxLevel) || 0;
        config.basePlatformRatio = rule.BasePlatformRatio ?? rule.basePlatformRatio ?? 0;
        config.levelRatios = fromLevelRatioJson(
          rule.LevelRatiosJson || rule.levelRatiosJson,
          config.maxLevel
        );
        syncLevelLength();
      } else {
        ElMessage.error('规则不存在');
        router.push('/agent-rules');
      }
    } else {
      // 新建模式：尝试加载第一条规则作为默认值
      const result = await fetchAgentRules({ page: 1, size: 1 });
      const rule = result.items?.[0];
      if (rule) {
        config.id = rule.ID || rule.id;
        config.maxLevel = (rule.MaxLevel || rule.maxLevel) || 0;
        config.basePlatformRatio = rule.BasePlatformRatio ?? rule.basePlatformRatio ?? 0;
        config.levelRatios = fromLevelRatioJson(
          rule.LevelRatiosJson || rule.levelRatiosJson,
          config.maxLevel
        );
        syncLevelLength();
      } else {
        config.id = undefined;
        syncLevelLength();
      }
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载规则失败');
    router.push('/agent-rules');
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  if (sumRatio.value > ratioLimit.value) {
    ElMessage.error('分润比例总和超出限制');
    return;
  }
  const schemaResult = validateSchema(agentRuleSchema, jsonModel.value);
  if (!schemaResult.valid || !jsonValid.value) {
    ElMessage.error('JSON 配置不合法');
    return;
  }
  saving.value = true;
  try {
    const payload = buildPayloadFromConfig();
    if (config.id) {
      await updateAgentRule(config.id, payload);
      ElMessage.success('更新成功');
    } else {
      const response = await createAgentRule(payload);
      config.id = response?.id;
      ElMessage.success('创建成功');
    }
    // 保存成功后跳转回列表页
    setTimeout(() => {
      router.push('/agent-rules');
    }, 1000);
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败');
  } finally {
    saving.value = false;
  }
};

const goBack = () => router.push('/agent-rules');

onMounted(() => {
  loadConfig();
});
</script>

<style scoped>
.agent-rule-page {
  padding: 16px;
}
.mb-16 {
  margin-bottom: 16px;
}
.tips {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}
.preview-control {
  display: flex;
  align-items: center;
  gap: 12px;
}
.mt-12 {
  margin-top: 12px;
}
.actions {
  text-align: right;
}
</style>

