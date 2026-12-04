/*
 * `use-sync-external-store` is a CommonJS shim for React 17, which TanStack Router's store imports. The studio
 * bundles its dependencies but uses the project's React, which CommonJS `require` can't reach from an ES module. So
 * the build points the shim here, at React 19's own hook, and at a port of the shim's `withSelector`, which React
 * doesn't ship. Ported from React's `useSyncExternalStoreWithSelector` (MIT).
 */
import { useDebugValue, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'

export { useSyncExternalStore }

export function useSyncExternalStoreWithSelector<Snapshot, Selection>(
  subscribe: (onStoreChange: () => void) => () => void,
  getSnapshot: () => Snapshot,
  getServerSnapshot: undefined | null | (() => Snapshot),
  selector: (snapshot: Snapshot) => Selection,
  isEqual?: (a: Selection, b: Selection) => boolean,
): Selection {
  const instance = useRef<{ hasValue: boolean; value: Selection | null } | null>(null)
  instance.current ??= { hasValue: false, value: null }
  const inst = instance.current

  const [getSelection, getServerSelection] = useMemo(() => {
    let hasMemo = false
    let memoizedSnapshot: Snapshot
    let memoizedSelection: Selection
    const memoizedSelector = (nextSnapshot: Snapshot): Selection => {
      if (!hasMemo) {
        hasMemo = true
        memoizedSnapshot = nextSnapshot
        const nextSelection = selector(nextSnapshot)
        if (isEqual !== undefined && inst.hasValue) {
          const current = inst.value as Selection
          if (isEqual(current, nextSelection)) {
            memoizedSelection = current
            return current
          }
        }
        memoizedSelection = nextSelection
        return nextSelection
      }
      const previousSelection = memoizedSelection
      if (Object.is(memoizedSnapshot, nextSnapshot)) {
        return previousSelection
      }
      const nextSelection = selector(nextSnapshot)
      if (isEqual !== undefined && isEqual(previousSelection, nextSelection)) {
        memoizedSnapshot = nextSnapshot
        return previousSelection
      }
      memoizedSnapshot = nextSnapshot
      memoizedSelection = nextSelection
      return nextSelection
    }
    const serverSnapshot = getServerSnapshot
    return [
      () => memoizedSelector(getSnapshot()),
      serverSnapshot == null ? undefined : () => memoizedSelector(serverSnapshot()),
    ]
  }, [getSnapshot, getServerSnapshot, selector, isEqual, inst])

  const value = useSyncExternalStore(subscribe, getSelection, getServerSelection)
  useEffect(() => {
    inst.hasValue = true
    inst.value = value
  }, [inst, value])
  useDebugValue(value)
  return value
}
