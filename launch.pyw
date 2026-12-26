import http.server, functools, os, threading, time, webbrowser
URL='http://localhost:8000'
last=time.time()
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        global last
        last=time.time()
        if self.path=='/ping': self.send_response(204); self.end_headers(); return
        super().do_GET()
try:
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',8000),functools.partial(H,directory=os.path.dirname(os.path.abspath(__file__))))
except OSError:
    webbrowser.open(URL); raise SystemExit
def watch():
    while time.time()-last<180: time.sleep(5)
    srv.shutdown()
threading.Thread(target=watch,daemon=True).start()
webbrowser.open(URL); srv.serve_forever()
