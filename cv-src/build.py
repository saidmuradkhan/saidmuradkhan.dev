"""Build the CV PDFs in public/cv from the HTML sources in this folder.

    python cv-src/build.py            # all versions
    python cv-src/build.py go react   # only some

Needs Google Chrome (or set CHROME to another Chromium-based browser) and `pip install pypdf`.
Each source file starts with a JSON comment holding its output name and PDF metadata.
Every CV must come out at exactly two A4 pages, or at the "pages" its JSON asks for; the build stops if one does not.
"""
import datetime, json, os, pathlib, re, shutil, subprocess, sys, tempfile

from pypdf import PdfReader, PdfWriter

HERE = pathlib.Path(__file__).resolve().parent
PUBLIC = HERE.parent / 'public'
VERSIONS = ['fullstack', 'react', 'laravel', 'python', 'go', 'ml', 'ux']
CHROME = os.environ.get('CHROME') or next(
    (p for p in [r'C:\Program Files\Google\Chrome\Application\chrome.exe',
                 r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
                 '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                 shutil.which('google-chrome') or '', shutil.which('chromium') or '']
     if p and os.path.exists(p)), None)
PAGES = 2


def assemble(name):
    src = (HERE / f'{name}.html').read_text(encoding='utf-8')
    m = re.match(r'\s*<!--(.*?)-->', src, re.S)
    meta = json.loads(m.group(1))
    body = src[m.end():]
    header = (HERE / 'partials/header.html').read_text(encoding='utf-8').replace('{{headline}}', meta['headline']).replace('{{role}}', name)  # the site opens on the matching role
    body = body.replace('{{header}}', header).replace('{{education}}', (HERE / 'partials/education.html').read_text(encoding='utf-8'))
    css = (HERE / 'style.css').read_text(encoding='utf-8')
    html = (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{meta["title"]}</title>'
            f'<style>{css}</style></head><body>{body}</body></html>')
    return meta, html


def build(name, tmp):
    meta, html = assemble(name)
    page = tmp / f'{name}.html'
    page.write_text(html, encoding='utf-8')
    raw = tmp / f'{name}.pdf'
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-pdf-header-footer',
                    f'--print-to-pdf={raw}', page.as_uri()], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
    reader = PdfReader(raw)
    pages = meta.get('pages', PAGES)  # a CV may ask for its own page count
    if len(reader.pages) != pages:
        raise SystemExit(f'{name}: {len(reader.pages)} pages, expected {pages}; nothing written for it')
    writer = PdfWriter(clone_from=reader)
    now = datetime.datetime.now().strftime("D:%Y%m%d%H%M%S+04'00'")
    writer.metadata = None
    writer.add_metadata({'/Title': meta['title'], '/Author': 'Said Muradkhan (Səid Muradxan)',
                         '/Subject': meta['subject'], '/Keywords': meta['keywords'],
                         '/CreationDate': now, '/ModDate': now})
    out = (HERE / meta['dir'] if 'dir' in meta else PUBLIC / 'cv') / meta['file']  # 'dir': a CV kept off the site
    out.parent.mkdir(exist_ok=True)
    with open(out, 'wb') as f:
        writer.write(f)
    print(f'{name}: {out.relative_to(HERE.parent)} ({len(reader.pages)} pages)')
    return out


if __name__ == '__main__':
    if not CHROME:
        raise SystemExit('Chrome not found: set CHROME to a Chromium-based browser')
    names = sys.argv[1:] or VERSIONS
    with tempfile.TemporaryDirectory() as t:
        for name in names:
            out = build(name, pathlib.Path(t))
            if name == 'fullstack':  # the old single-CV link keeps pointing at the full-stack version
                shutil.copyfile(out, PUBLIC / 'Said_Muradkhan_CV.pdf')
