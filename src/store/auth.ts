import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { UserInfo } from '../types/auth';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(localStorage.getItem('token') || '');
  const storedUserInfo = loadStoredUserInfo();
  const userInfo = ref<UserInfo | null>(storedUserInfo);
  const perms = ref<string[]>(storedUserInfo?.permissions || []);
  const profileLoaded = ref(!!storedUserInfo);

  const isLoggedIn = computed(() => !!token.value);

  function setToken(newToken: string) {
    token.value = newToken;
    localStorage.setItem('token', newToken);
  }

  function setUserInfo(info: UserInfo) {
    userInfo.value = info;
    perms.value = info.permissions || [];
    profileLoaded.value = true;
    localStorage.setItem('userInfo', JSON.stringify(info));
  }

  function hasPerm(perm: string): boolean {
    if (!perm) return true;
    return perms.value.includes(perm) || perms.value.includes('*');
  }

  function logout() {
    token.value = '';
    userInfo.value = null;
    perms.value = [];
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    profileLoaded.value = false;
  }

  return {
    token,
    userInfo,
    perms,
    profileLoaded,
    isLoggedIn,
    setToken,
    setUserInfo,
    hasPerm,
    logout,
  };
});

function loadStoredUserInfo(): UserInfo | null {
  const raw = localStorage.getItem('userInfo');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserInfo;
  } catch {
    return null;
  }
}

