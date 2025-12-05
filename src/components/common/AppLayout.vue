<template>
  <el-container class="app-wrapper">
    <el-aside width="200px">
      <SideMenu />
    </el-aside>
    <el-container>
      <el-header>
        <TopBar />
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import SideMenu from './SideMenu.vue';
import TopBar from './TopBar.vue';
</script>

<style scoped>
.app-wrapper {
  height: 100vh;
  width: 100%;
}
.el-header {
  padding: 0;
}
.el-aside {
  background-color: #fff;
  border-right: 1px solid #eee;
}
</style>
