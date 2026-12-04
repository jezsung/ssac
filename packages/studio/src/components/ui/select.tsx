import * as React from 'react'
import { cn } from '@/lib/utils'
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import { Select as SelectPrimitive } from 'radix-ui'

function Select({ ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup({ ...props }: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue({ ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = 'default',
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: 'sm' | 'default'
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        'ss:flex ss:w-fit ss:items-center ss:justify-between ss:gap-2 ss:rounded-md ss:border ss:border-input ss:bg-transparent ss:px-3 ss:py-2 ss:text-sm ss:whitespace-nowrap ss:shadow-xs ss:transition-[color,box-shadow] ss:outline-none ss:focus-visible:border-ring ss:focus-visible:ring-[3px] ss:focus-visible:ring-ring/50 ss:disabled:cursor-not-allowed ss:disabled:opacity-50 ss:aria-invalid:border-destructive ss:aria-invalid:ring-destructive/20 ss:data-[placeholder]:text-muted-foreground ss:data-[size=default]:h-9 ss:data-[size=sm]:h-8 ss:*:data-[slot=select-value]:line-clamp-1 ss:*:data-[slot=select-value]:flex ss:*:data-[slot=select-value]:items-center ss:*:data-[slot=select-value]:gap-2 ss:dark:bg-input/30 ss:dark:hover:bg-input/50 ss:dark:aria-invalid:ring-destructive/40 ss:[&_svg]:pointer-events-none ss:[&_svg]:shrink-0 ss:[&_svg:not([class*=size-])]:size-4 ss:[&_svg:not([class*=text-])]:text-muted-foreground',
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="ss:size-4 ss:opacity-50" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = 'item-aligned',
  align = 'center',
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        className={cn(
          'ss:relative ss:z-50 ss:max-h-(--radix-select-content-available-height) ss:min-w-[8rem] ss:origin-(--radix-select-content-transform-origin) ss:overflow-x-hidden ss:overflow-y-auto ss:rounded-md ss:border ss:bg-popover ss:text-popover-foreground ss:shadow-md ss:data-[side=bottom]:slide-in-from-top-2 ss:data-[side=left]:slide-in-from-right-2 ss:data-[side=right]:slide-in-from-left-2 ss:data-[side=top]:slide-in-from-bottom-2 ss:data-[state=closed]:animate-out ss:data-[state=closed]:fade-out-0 ss:data-[state=closed]:zoom-out-95 ss:data-[state=open]:animate-in ss:data-[state=open]:fade-in-0 ss:data-[state=open]:zoom-in-95',
          position === 'popper' &&
            'ss:data-[side=bottom]:translate-y-1 ss:data-[side=left]:-translate-x-1 ss:data-[side=right]:translate-x-1 ss:data-[side=top]:-translate-y-1',
          className,
        )}
        position={position}
        align={align}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            'ss:p-1',
            position === 'popper' &&
              'ss:h-[var(--radix-select-trigger-height)] ss:w-full ss:min-w-[var(--radix-select-trigger-width)] ss:scroll-my-1',
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn('ss:px-2 ss:py-1.5 ss:text-xs ss:text-muted-foreground', className)}
      {...props}
    />
  )
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        'ss:relative ss:flex ss:w-full ss:cursor-default ss:items-center ss:gap-2 ss:rounded-sm ss:py-1.5 ss:pr-8 ss:pl-2 ss:text-sm ss:outline-hidden ss:select-none ss:focus:bg-accent ss:focus:text-accent-foreground ss:data-[disabled]:pointer-events-none ss:data-[disabled]:opacity-50 ss:[&_svg]:pointer-events-none ss:[&_svg]:shrink-0 ss:[&_svg:not([class*=size-])]:size-4 ss:[&_svg:not([class*=text-])]:text-muted-foreground ss:*:[span]:last:flex ss:*:[span]:last:items-center ss:*:[span]:last:gap-2',
        className,
      )}
      {...props}
    >
      <span
        data-slot="select-item-indicator"
        className="ss:absolute ss:right-2 ss:flex ss:size-3.5 ss:items-center ss:justify-center"
      >
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="ss:size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn('ss:pointer-events-none ss:-mx-1 ss:my-1 ss:h-px ss:bg-border', className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn('ss:flex ss:cursor-default ss:items-center ss:justify-center ss:py-1', className)}
      {...props}
    >
      <ChevronUpIcon className="ss:size-4" />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn('ss:flex ss:cursor-default ss:items-center ss:justify-center ss:py-1', className)}
      {...props}
    >
      <ChevronDownIcon className="ss:size-4" />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
