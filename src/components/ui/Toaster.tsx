import { Toaster as Sonner, toast } from 'sonner';
import { useDirection } from '@/hooks/useDirection';

export { toast };

export function Toaster() {
  const dir = useDirection();
  return (
    <Sonner
      dir={dir}
      position={dir === 'rtl' ? 'bottom-left' : 'bottom-right'}
      toastOptions={{
        classNames: {
          toast: '!rounded-(--radius-card) !border-line !bg-paper !text-ink !shadow-soft',
          description: '!text-ink-soft',
        },
      }}
    />
  );
}
