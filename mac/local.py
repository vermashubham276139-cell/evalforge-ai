"""Single-user, loopback-only server. No package installation required."""
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlsplit
import os, json, webbrowser, threading
import engine

class Handler(BaseHTTPRequestHandler):
    def reply(self,data,mime='application/json',status=200):
        if mime=='application/json':
            data=json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Content-Type',mime+'; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        path=urlsplit(self.path).path
        if self.headers.get('Host','').split(':')[0] not in ('localhost','127.0.0.1'):
            return self.reply({'detail':'Local connections only'},status=403)
        try:
            if self.command=='GET':
                if path in engine.PAGES:
                    return self.reply((engine.ROOT/'index.html').read_bytes(),'text/html')
                if path in engine.ASSETS:
                    return self.reply((engine.ROOT.parent/'dist'/path[1:]).read_bytes(),engine.ASSETS[path])
                return self.reply(engine.dispatch(path))
            size=int(self.headers.get('Content-Length','0'))
            if self.headers.get_content_type()!='application/json' or not 0<size<=8000000:
                raise ValueError('Send a JSON dataset under 8 MB.')
            self.reply(engine.dispatch(path,json.loads(self.rfile.read(size))))
        except ValueError as e:
            self.reply({'detail':str(e)},status=422)
        except LookupError:
            self.reply({'detail':'Record or model output not found.'},status=404)
        except Exception:
            self.reply({'detail':'Check the dataset format or model connection. For offline use, clear the model names.'},status=422)
    do_POST=do_GET

if __name__=='__main__':
    port=int(os.getenv('PORT','8767'))
    server=ThreadingHTTPServer(('127.0.0.1',port),Handler)
    url=f'http://127.0.0.1:{port}'
    print('EvalForge is running at',url,flush=True)
    if os.getenv('OPEN_BROWSER'):
        threading.Timer(.5,lambda:webbrowser.open(url)).start()
    server.serve_forever()
