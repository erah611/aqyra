"""Local preview with the live site's clean URLs (/careers serves careers.html).

    python dev-server.py          # http://localhost:8000
    python dev-server.py 8080     # another port

Static files only: the forms need PHP (see README → Running locally).
Not deployed (it is not listed in .cpanel.yml).
"""
import http.server
import os
import sys


class CleanUrlHandler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        path, _, query = self.path.partition('?')
        name = path.lstrip('/')
        if name.endswith('.html'):  # like .htaccess: /careers.html → /careers
            target = '/' + ('' if name == 'index.html' else name[:-5])
            self.send_response(301)
            self.send_header('Location', target + ('?' + query if query else ''))
            self.end_headers()
            return None
        if name and '.' not in name and os.path.isfile(name + '.html'):
            self.path = '/' + name + '.html' + ('?' + query if query else '')
        return super().send_head()


if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f'Serving on http://localhost:{port}')
    http.server.ThreadingHTTPServer(('', port), CleanUrlHandler).serve_forever()
