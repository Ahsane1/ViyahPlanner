import { useUi } from '@/stores/uiStore';

export const useDirection = () => (useUi((s) => s.language) === 'ur' ? 'rtl' : 'ltr');
