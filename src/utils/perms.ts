import { useAuthStore } from '../store/auth';

export const hasPerm = (perm?: string) => {
  if (!perm) return true;
  const auth = useAuthStore();
  return auth.hasPerm(perm);
};

export const filterMenuByPerm = <T extends { perm?: string }>(items: T[]) =>
  items.filter((item) => hasPerm(item.perm));

