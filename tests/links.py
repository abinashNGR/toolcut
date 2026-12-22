"""Check static HTML targets against a simulated GitHub Pages project root."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import json

root = Path(__file__).resolve().parents[1]
site = 'https://abinashngr.github.io/toolcut/'
checked = 0

class Links(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.base = urljoin(site, path.relative_to(root).as_posix())
        self.origin = path
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        global checked
        attrs = dict(attrs)
        if tag == 'base':
            self.base = urljoin(self.base, attrs['href'])
            return
        for key in ('href', 'src'):
            if key not in attrs:
                continue
            url = urlsplit(urljoin(self.base, attrs[key]))
            assert url.hostname == 'abinashngr.github.io' and url.path.startswith('/toolcut/'), (self.origin, url)
            path = root / unquote(url.path[len('/toolcut/'):])
            if path.is_dir():
                path = path / 'index.html'
            assert path.is_file(), (self.origin, path)
            checked += 1

pages = list(root.rglob('index.html'))
for path in pages:
    if not any(k in path.parts for k in ('node_modules', '.venv')):
        Links(path)
for icon in json.loads((root / 'site.webmanifest').read_text())['icons']:
    assert (root / icon['src']).is_file()
print(f'{checked} HTML references resolved')
