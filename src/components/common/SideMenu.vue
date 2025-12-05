<template>
  <el-menu
    :default-active="activePath"
    class="el-menu-vertical"
    router
    :collapse="isCollapse"
  >
    <el-menu-item index="/dashboard">
      <el-icon><DataBoard /></el-icon>
      <span>仪表盘</span>
    </el-menu-item>

    <el-menu-item index="/scenes">
      <el-icon><List /></el-icon>
      <span>场次管理</span>
    </el-menu-item>

    <el-sub-menu index="/rules">
      <template #title>
        <el-icon><Setting /></el-icon>
        <span>规则管理</span>
      </template>
      <el-menu-item index="/rake-rules">抽成规则</el-menu-item>
      <el-menu-item index="/agent-rules">代理规则</el-menu-item>
    </el-sub-menu>

    <el-menu-item index="/users">
      <el-icon><User /></el-icon>
      <span>用户管理</span>
    </el-menu-item>

    <el-menu-item index="/matches">
      <el-icon><VideoPlay /></el-icon>
      <span>对局审计</span>
    </el-menu-item>

    <el-sub-menu index="/finance">
      <template #title>
        <el-icon><Money /></el-icon>
        <span>财务报表</span>
      </template>
      <el-menu-item index="/finance/recharge">充值报表</el-menu-item>
      <el-menu-item index="/finance/rake">抽成报表</el-menu-item>
      <el-menu-item index="/finance/agent">代理分润</el-menu-item>
    </el-sub-menu>

    <el-sub-menu index="/risk">
      <template #title>
        <el-icon><Warning /></el-icon>
        <span>风控管理</span>
      </template>
      <el-menu-item index="/risk/alerts">风控警报</el-menu-item>
      <el-menu-item index="/risk/config">风控配置</el-menu-item>
    </el-sub-menu>
  </el-menu>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { DataBoard, List, Setting, User, VideoPlay, Money, Warning } from '@element-plus/icons-vue';

const route = useRoute();
const activePath = computed(() => (route.meta?.activeMenu as string) || route.path);
const isCollapse = ref(false);
</script>

<style scoped>
.el-menu-vertical {
  height: 100%;
  border-right: none;
}
</style>

