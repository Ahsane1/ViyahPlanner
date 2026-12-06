import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { haptic } from '@/lib/haptics';

const button = cva(
  'inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap rounded-(--radius-control) transition-[background,color,box-shadow,transform] duration-150 disabled:opacity-50 disabled:pointer-events-none active:translate-y-px',
  {
    variants: {
      variant: {
        primary: 'bg-sage-600 text-white hover:bg-sage-700',
        secondary: 'border border-ink/25 text-ink hover:border-ink hover:bg-paper',
        ghost: 'text-ink hover:bg-sage-100',
        danger: 'bg-terracotta-600 text-white hover:brightness-95',
        gold: 'bg-ink text-ivory hover:bg-sage-700 ring-1 ring-gold-500/60',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
        xl: 'h-14 px-8 text-lg', // guest and check-in screens: large touch targets
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof button> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, onClick, ...props }, ref) => (
  <button
    ref={ref} className={cn(button({ variant, size }), className)} {...props}
    onClick={(e) => { haptic(variant === 'danger' ? 'warning' : 'tap'); onClick?.(e); }}
  />
));
Button.displayName = 'Button';
