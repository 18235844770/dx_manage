import { createApp, watch } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import App from './App.vue';
import router from './router';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import { useAuthStore } from './store/auth';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.use(ElementPlus);

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

const authStore = useAuthStore(pinia);
if (authStore.token && !authStore.profileLoaded) {
  authStore.logout();
}

// Custom directive for permissions
app.directive('perm', {
  mounted(el, binding) {
    const auth = useAuthStore();
    const checkPerm = () => {
      if (!auth.hasPerm(binding.value)) {
        el.parentNode?.removeChild(el);
      }
    };
    if (auth.profileLoaded || !auth.token) {
      checkPerm();
      return;
    }
    const stop = watch(
      () => auth.profileLoaded,
      (loaded) => {
        if (loaded) {
          checkPerm();
          stop();
        }
      }
    );
  },
});

app.mount('#app');

