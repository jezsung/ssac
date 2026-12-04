import { RouterProvider } from '@tanstack/react-router'
import { createRoot } from 'react-dom/client'

import { updates } from './Artwork'
import { TooltipProvider } from './components/ui/tooltip'
import { router } from './router'
import styles from './styles.css?inline'

const style = document.createElement('style')
style.dataset.sac = ''
style.textContent = styles
document.head.prepend(style)

createRoot(document.getElementById('screenshots-as-code')!).render(
  <TooltipProvider>
    <RouterProvider router={router} />
  </TooltipProvider>,
)

// The dev server's entry module fires this after every hot update, since the built studio has no `import.meta.hot`.
;(globalThis as { __sacUpdates?: EventTarget }).__sacUpdates = updates
