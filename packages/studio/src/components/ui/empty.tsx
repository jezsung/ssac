import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

function Empty({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty"
      className={cn(
        'ss:flex ss:min-w-0 ss:flex-1 ss:flex-col ss:items-center ss:justify-center ss:gap-6 ss:rounded-lg ss:border-dashed ss:p-6 ss:text-center ss:text-balance ss:md:p-12',
        className,
      )}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-header"
      className={cn('ss:flex ss:max-w-sm ss:flex-col ss:items-center ss:gap-2 ss:text-center', className)}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  'ss:mb-2 ss:flex ss:shrink-0 ss:items-center ss:justify-center ss:[&_svg]:pointer-events-none ss:[&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'ss:bg-transparent',
        icon: 'ss:flex ss:size-10 ss:shrink-0 ss:items-center ss:justify-center ss:rounded-lg ss:bg-muted ss:text-foreground ss:[&_svg:not([class*=size-])]:size-6',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function EmptyMedia({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div data-slot="empty-title" className={cn('ss:text-lg ss:font-medium ss:tracking-tight', className)} {...props} />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        'ss:text-sm/relaxed ss:text-muted-foreground ss:[&>a]:underline ss:[&>a]:underline-offset-4 ss:[&>a:hover]:text-primary',
        className,
      )}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        'ss:flex ss:w-full ss:max-w-sm ss:min-w-0 ss:flex-col ss:items-center ss:gap-4 ss:text-sm ss:text-balance',
        className,
      )}
      {...props}
    />
  )
}

export { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia }
