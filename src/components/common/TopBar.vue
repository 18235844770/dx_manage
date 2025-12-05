<template>
  <div class="top-bar">
    <div class="breadcrumb">
      <slot name="breadcrumb">仪表盘</slot>
    </div>
    <div class="user-info">
      <el-dropdown>
        <span class="el-dropdown-link">
          {{ displayName }}
          <el-icon class="el-icon--right">
            <arrow-down />
          </el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowDown } from '@element-plus/icons-vue';
import { useAuthStore } from '../../store/auth';
import { useRouter } from 'vue-router';

import { computed } from 'vue';

const authStore = useAuthStore();
const router = useRouter();
const displayName = computed(
  () =>
    authStore.userInfo?.displayName ||
    authStore.userInfo?.nickname ||
    authStore.userInfo?.username ||
    '管理员'
);

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
.top-bar {
  height: 50px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid #eee;
}
.user-info {
  display: flex;
  align-items: center;
}
</style>

