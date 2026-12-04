import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Slot } from 'radix-ui'

const buttonVariants = cva(
  'ss:inline-flex ss:shrink-0 ss:items-center ss:justify-center ss:gap-2 ss:rounded-md ss:text-sm ss:font-medium ss:whitespace-nowrap ss:transition-all ss:outline-none ss:focus-visible:border-ring ss:focus-visible:ring-[3px] ss:focus-visible:ring-ring/50 ss:disabled:pointer-events-none ss:disabled:opacity-50 ss:aria-invalid:border-destructive ss:aria-invalid:ring-destructive/20 ss:dark:aria-invalid:ring-destructive/40 ss:[&_svg]:pointer-events-none ss:[&_svg]:shrink-0 ss:[&_svg:not([class*=size-])]:size-4',
  {
    variants: {
      variant: {
        default: 'ss:bg-primary ss:text-primary-foreground ss:hover:bg-primary/90',
        destructive:
          'ss:bg-destructive ss:text-white ss:hover:bg-destructive/90 ss:focus-visible:ring-destructive/20 ss:dark:bg-destructive/60 ss:dark:focus-visible:ring-destructive/40',
        outline:
          'ss:border ss:bg-background ss:shadow-xs ss:hover:bg-accent ss:hover:text-accent-foreground ss:dark:border-input ss:dark:bg-input/30 ss:dark:hover:bg-input/50',
        secondary: 'ss:bg-secondary ss:text-secondary-foreground ss:hover:bg-secondary/80',
        ghost: 'ss:hover:bg-accent ss:hover:text-accent-foreground ss:dark:hover:bg-accent/50',
        link: 'ss:text-primary ss:underline-offset-4 ss:hover:underline',
      },
      size: {
        default: 'ss:h-9 ss:px-4 ss:py-2 ss:has-[>svg]:px-3',
        xs: 'ss:h-6 ss:gap-1 ss:rounded-md ss:px-2 ss:text-xs ss:has-[>svg]:px-1.5 ss:[&_svg:not([class*=size-])]:size-3',
        sm: 'ss:h-8 ss:gap-1.5 ss:rounded-md ss:px-3 ss:has-[>svg]:px-2.5',
        lg: 'ss:h-10 ss:rounded-md ss:px-6 ss:has-[>svg]:px-4',
        icon: 'ss:size-9',
        'icon-xs': 'ss:size-6 ss:rounded-md ss:[&_svg:not([class*=size-])]:size-3',
        'icon-sm': 'ss:size-8',
        'icon-lg': 'ss:size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
