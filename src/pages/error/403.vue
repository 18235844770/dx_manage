<template>
  <div class="forbidden-page">
    <el-result icon="warning" title="403 - 没有权限" sub-title="请联系管理员开通权限">
      <template #extra>
        <el-button type="primary" @click="goHome">返回仪表盘</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();
const goHome = () => router.push('/dashboard');
</script>

<style scoped>
.forbidden-page {
  display: flex;
  align-items: center;
  justify-content: center;
  height: calc(100vh - 100px);
}
</style>

