import { roles } from './data.js'

const KEY = 'role'

// ?role=react in the address picks the version of the page for that vacancy. It is kept for the tab,
// so a case study or the other language does not lose it. An unknown role goes back to the default.
export function currentRole() {
  if (typeof window === 'undefined') return 'fullstack'
  const asked = new URLSearchParams(window.location.search).get('role')
  let role = asked?.toLowerCase()
  try {
    if (asked === null) role = window.sessionStorage.getItem(KEY)
    else window.sessionStorage.setItem(KEY, Object.hasOwn(roles, role) ? role : 'fullstack')
  } catch { /* storage blocked: the address alone decides */ }
  return Object.hasOwn(roles, role || '') ? role : 'fullstack'
}
