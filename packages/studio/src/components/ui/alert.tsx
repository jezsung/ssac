import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const alertVariants = cva(
  'ss:relative ss:grid ss:w-full ss:grid-cols-[0_1fr] ss:items-start ss:gap-y-0.5 ss:rounded-lg ss:border ss:px-4 ss:py-3 ss:text-sm ss:has-[>svg]:grid-cols-[calc(var(--ss-spacing)*4)_1fr] ss:has-[>svg]:gap-x-3 ss:[&>svg]:size-4 ss:[&>svg]:translate-y-0.5 ss:[&>svg]:text-current',
  {
    variants: {
      variant: {
        default: 'ss:bg-card ss:text-card-foreground',
        destructive:
          'ss:bg-card ss:text-destructive ss:*:data-[slot=alert-description]:text-destructive/90 ss:[&>svg]:text-current',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function Alert({ className, variant, ...props }: React.ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  return <div data-slot="alert" role="alert" className={cn(alertVariants({ variant }), className)} {...props} />
}

function AlertTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-title"
      className={cn('ss:col-start-2 ss:line-clamp-1 ss:min-h-4 ss:font-medium ss:tracking-tight', className)}
      {...props}
    />
  )
}

function AlertDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        'ss:col-start-2 ss:grid ss:justify-items-start ss:gap-1 ss:text-sm ss:text-muted-foreground ss:[&_p]:leading-relaxed',
        className,
      )}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription }
