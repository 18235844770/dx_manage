<template>
  <div class="json-editor-wrapper">
    <div ref="editorEl" class="json-editor" :style="{ height }" />
    <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue';
import { validateSchema } from '../../utils/schema';

const props = defineProps<{
  modelValue: any;
  schema?: object;
  height?: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: any): void;
  (e: 'validity-change', value: { valid: boolean; error?: string }): void;
}>();

const height = props.height ?? '320px';
const editorEl = ref<HTMLElement | null>(null);
let editor: any;
let monacoInstance: typeof import('monaco-editor/esm/vs/editor/editor.api');
const errorMessage = ref('');

const initEditor = async () => {
  if (!editorEl.value) return;
  monacoInstance = await import('monaco-editor/esm/vs/editor/editor.api');
  editor = monacoInstance.editor.create(editorEl.value, {
    value: JSON.stringify(props.modelValue, null, 2),
    language: 'json',
    minimap: { enabled: false },
    automaticLayout: true,
    theme: 'vs-dark',
  });

  editor.onDidChangeModelContent(() => {
    const value = editor.getValue();
    handleChange(value);
  });
};

const handleChange = (value: string) => {
  try {
    const parsed = JSON.parse(value);
    errorMessage.value = '';
    if (props.schema) {
      const result = validateSchema(props.schema, parsed);
      if (!result.valid) {
        const msg = result.errors?.[0]?.message || 'JSON 不符合 Schema';
        errorMessage.value = msg;
        emit('validity-change', { valid: false, error: msg });
        return;
      }
    }
    emit('update:modelValue', parsed);
    emit('validity-change', { valid: true });
  } catch (error: any) {
    errorMessage.value = error.message;
    emit('validity-change', { valid: false, error: error.message });
  }
};

watch(
  () => props.modelValue,
  (val) => {
    if (editor && val) {
      const value = JSON.stringify(val, null, 2);
      if (value !== editor.getValue()) {
        editor.setValue(value);
      }
    }
  }
);

onMounted(() => {
  initEditor();
});

onBeforeUnmount(() => {
  editor?.dispose();
});
</script>

<style scoped>
.json-editor-wrapper {
  width: 100%;
}
.json-editor {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}
.error-text {
  color: #f56c6c;
  margin-top: 8px;
  font-size: 12px;
}
</style>

