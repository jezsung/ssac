import * as React from 'react'
import { cn } from '@/lib/utils'
import { Tooltip as TooltipPrimitive } from 'radix-ui'

function TooltipProvider({ delayDuration = 0, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...props} />
}

function Tooltip({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          'ss:z-50 ss:w-fit ss:origin-(--radix-tooltip-content-transform-origin) ss:animate-in ss:rounded-md ss:bg-foreground ss:px-3 ss:py-1.5 ss:text-xs ss:text-balance ss:text-background ss:fade-in-0 ss:zoom-in-95 ss:data-[side=bottom]:slide-in-from-top-2 ss:data-[side=left]:slide-in-from-right-2 ss:data-[side=right]:slide-in-from-left-2 ss:data-[side=top]:slide-in-from-bottom-2 ss:data-[state=closed]:animate-out ss:data-[state=closed]:fade-out-0 ss:data-[state=closed]:zoom-out-95',
          className,
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="ss:z-50 ss:size-2.5 ss:translate-y-[calc(-50%_-_2px)] ss:rotate-45 ss:rounded-[2px] ss:bg-foreground ss:fill-foreground" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
