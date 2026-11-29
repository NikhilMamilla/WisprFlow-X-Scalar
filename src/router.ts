// Tiny path-based navigation: push a real URL (no "#") and notify the
// popstate listener in App.tsx so it swaps screens without a full reload.
export function navigate(path: string) {
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
