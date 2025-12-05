<template>
  <el-dialog v-model="visible" :title="options.title" width="420px" :close-on-click-modal="false">
    <p>{{ options.message }}</p>
    <template #footer>
      <el-button @click="handleCancel">{{ options.cancelText }}</el-button>
      <el-button type="primary" :disabled="options.requireReason && !reason" @click="handleConfirm">
        {{ options.confirmText }}
      </el-button>
    </template>
    <el-input
      v-if="options.requireReason"
      v-model="reason"
      type="textarea"
      :rows="3"
      placeholder="请输入操作原因"
      style="margin-top: 12px"
    />
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  requireReason?: boolean;
}

const visible = ref(false);
const reason = ref('');
const options = reactive<Required<ConfirmOptions>>({
  title: '确认操作',
  message: '',
  confirmText: '确认',
  cancelText: '取消',
  requireReason: false,
});

let resolver: ((value: { confirmed: boolean; reason?: string }) => void) | null = null;

const open = (payload: ConfirmOptions) => {
  Object.assign(options, payload);
  visible.value = true;
  reason.value = '';
  return new Promise<{ confirmed: boolean; reason?: string }>((resolve) => {
    resolver = resolve;
  });
};

const close = () => {
  visible.value = false;
};

const handleConfirm = () => {
  resolver?.({ confirmed: true, reason: reason.value });
  close();
};

const handleCancel = () => {
  resolver?.({ confirmed: false });
  close();
};

defineExpose({ open });
</script>

