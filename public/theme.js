try {
  var d = document.documentElement
  var t = localStorage.getItem('theme')
  if (t !== 'light' && t !== 'dark') t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  d.dataset.theme = t
  // each page names its own two browser-bar colours; use the one for the chosen theme in both tags
  var m = document.querySelectorAll('meta[name="theme-color"]')
  var c = ''
  for (var i = 0; i < m.length; i++) if (m[i].media.indexOf(t) > -1) c = m[i].content
  for (var j = 0; c && j < m.length; j++) m[j].content = c
} catch (e) {}
