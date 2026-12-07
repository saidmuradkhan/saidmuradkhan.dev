// Points the main Download button at the file for the visitor's platform.
// Download links are filled in at build time (scripts/prerender.js); in dev they still hold
// their __PD_*__ placeholders, so fall back to the GitHub releases page.
const RELEASES = 'https://github.com/saidmuradkhan/pocketdesk/releases/latest'

for (const a of document.querySelectorAll('a[href^="__PD_"]')) a.href = RELEASES
for (const el of document.querySelectorAll('[data-pd-ver]')) if (el.textContent.startsWith('__PD_')) el.textContent = 'latest'

function detect() {
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  if (/Windows/.test(ua)) return 'windows'
  if (/Mac OS X|Macintosh/.test(ua)) return 'mac'
  if (/Linux|X11/.test(ua)) return 'linux'
  return null
}

const labels = { windows: 'Windows', mac: 'macOS', linux: 'Linux', android: 'Android', ios: 'iPhone' }
const os = detect()
const card = os && document.querySelector(`.dl[data-os="${os}"]`)
const btn = document.getElementById('primary-dl')
if (card && btn) {
  card.classList.add('mine')
  btn.href = card.getAttribute('href')
  btn.firstChild.textContent = os === 'ios' ? 'Get it for iPhone ' : `Download for ${labels[os]} `
  const note = document.getElementById('primary-note')
  if (note) {
    note.textContent = os === 'ios' || os === 'android'
      ? 'Free · also install it on your computer'
      : 'Free · other platforms below'
  }
}
