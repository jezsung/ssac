'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Toggle as TogglePrimitive } from 'radix-ui'

const toggleVariants = cva(
  'ss:inline-flex ss:items-center ss:justify-center ss:gap-2 ss:rounded-md ss:text-sm ss:font-medium ss:whitespace-nowrap ss:transition-[color,box-shadow] ss:outline-none ss:hover:bg-muted ss:hover:text-muted-foreground ss:focus-visible:border-ring ss:focus-visible:ring-[3px] ss:focus-visible:ring-ring/50 ss:disabled:pointer-events-none ss:disabled:opacity-50 ss:aria-invalid:border-destructive ss:aria-invalid:ring-destructive/20 ss:data-[state=on]:bg-accent ss:data-[state=on]:text-accent-foreground ss:dark:aria-invalid:ring-destructive/40 ss:[&_svg]:pointer-events-none ss:[&_svg]:shrink-0 ss:[&_svg:not([class*=size-])]:size-4',
  {
    variants: {
      variant: {
        default: 'ss:bg-transparent',
        outline:
          'ss:border ss:border-input ss:bg-transparent ss:shadow-xs ss:hover:bg-accent ss:hover:text-accent-foreground',
      },
      size: {
        default: 'ss:h-9 ss:min-w-9 ss:px-2',
        sm: 'ss:h-8 ss:min-w-8 ss:px-1.5',
        lg: 'ss:h-10 ss:min-w-10 ss:px-2.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root data-slot="toggle" className={cn(toggleVariants({ variant, size, className }))} {...props} />
  )
}

export { Toggle, toggleVariants }
