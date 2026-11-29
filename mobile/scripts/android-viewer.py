import http.server, subprocess, json, threading
from pathlib import Path
ADB=str(Path.home() / 'Android/Sdk/platform-tools/adb')
SERIAL='emulator-5580'
PORT=8094
lock=threading.Lock()
page='''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wortschatz · Android</title><style>body{margin:0;background:#eef4fc;color:#142840;font:15px system-ui;display:flex;align-items:center;flex-direction:column}header{padding:12px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}button{min-height:44px;border:1px solid #b8c9e1;background:white;border-radius:12px;padding:0 16px}img{height:calc(100dvh - 80px);max-width:100%;object-fit:contain;border-radius:22px;box-shadow:0 8px 40px #1233;touch-action:none;user-select:none}span{color:#47617e}</style><header><b>Wortschatz · Android</b><span id="status">Ulanmoqda…</span><button onclick="send({key:'back'})">Orqaga</button><button onclick="send({key:'home'})">Bosh ekran</button><button onclick="send({key:'open_app'})">APK ilovani ochish</button><button onclick="send({key:'restart_app'})">Ilovani qayta ishga tushirish</button></header><details><summary>Sinov boshqaruvi</summary><label>X % <input id="tap-x" type="number" min="0" max="100" step="0.1" value="50"></label><label>Y % <input id="tap-y" type="number" min="0" max="100" step="0.1" value="50"></label><button onclick="tapPosition()">Nuqtani bosish</button><button onclick="swipePhone(1)">Pastga surish</button><button onclick="swipePhone(-1)">Yuqoriga surish</button></details><img draggable="false" id="screen" alt="Android ilovasi"><script>const img=document.querySelector('img'),status=document.querySelector('#status');async function frame(){try{const r=await fetch('/screen');if(!r.ok)throw Error();const u=URL.createObjectURL(await r.blob());const old=img.src;await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=u});if(old.startsWith('blob:'))URL.revokeObjectURL(old);status.textContent='Jonli · bosing va suring'}catch{status.textContent='Yuklanmoqda…'}setTimeout(frame,650)}async function send(v){const r=await fetch('/input',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});if(!r.ok)status.textContent="Boshqaruv xatosi: "+r.status}function tapPosition(){const x=Number(document.getElementById("tap-x").value),y=Number(document.getElementById("tap-y").value);if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>100||y<0||y>100)return;const p=[Math.round(x*img.naturalWidth/100),Math.round(y*img.naturalHeight/100)];send({from:p,to:p})}function swipePhone(direction){const x=Math.round(img.naturalWidth/2),a=Math.round(img.naturalHeight*.8),b=Math.round(img.naturalHeight*.3);send({from:[x,direction>0?a:b],to:[x,direction>0?b:a]})}function xy(e){let r=img.getBoundingClientRect();return [Math.round((e.clientX-r.left)*img.naturalWidth/r.width),Math.round((e.clientY-r.top)*img.naturalHeight/r.height)]}let down;img.onpointerdown=e=>{img.setPointerCapture(e.pointerId);down=xy(e)};img.onpointerup=e=>{if(!down)return;const p=xy(e);send({from:down,to:p});down=null};frame();</script>'''
class Handler(http.server.BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def safe(self):return self.headers.get('Host') in [f'127.0.0.1:{PORT}',f'localhost:{PORT}']
 def respond(self,n,data,mime):
  self.send_response(n);self.send_header('Content-Type',mime);self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
 def do_GET(self):
  if not self.safe():return self.respond(403,b'Forbidden','text/plain')
  if self.path=='/':return self.respond(200,page.encode(),'text/html; charset=utf-8')
  if self.path!='/screen':return self.respond(404,b'','text/plain')
  try:
   with lock:r=subprocess.run([ADB,'-s',SERIAL,'exec-out','screencap','-p'],capture_output=True,timeout=12,check=True)
   self.respond(200,r.stdout,'image/png')
  except Exception:self.respond(503,b'Waiting','text/plain')
 def do_POST(self):
  if not self.safe() or self.path!='/input' or self.headers.get('Origin') not in [f'http://127.0.0.1:{PORT}',f'http://localhost:{PORT}']:return self.respond(403,b'Forbidden','text/plain')
  try:
   length=int(self.headers.get('Content-Length','0'))
   if not 0<length<256:raise ValueError()
   v=json.loads(self.rfile.read(length))
   if v=={'key':'back'}:args=['keyevent','4']
   elif v=={'key':'home'}:args=['keyevent','3']
   elif v=={'key':'open_app'}:args=None
   elif v=={'key':'restart_app'}:args='restart'
   else:
    if set(v)!={'from','to'}:raise ValueError()
    a,b=v['from'],v['to']
    if not all(isinstance(p,list) and len(p)==2 and all(type(c)==int and 0<=c<=2560 for c in p) for p in [a,b]):raise ValueError()
    args=['tap',*map(str,b)] if abs(a[0]-b[0])+abs(a[1]-b[1])<20 else ['swipe',*map(str,a),*map(str,b),'350']
   with lock:
    if args=='restart':
     subprocess.run([ADB,'-s',SERIAL,'shell','am','force-stop','uz.wortschatz.internal'],capture_output=True,check=True,timeout=5)
     args=None
    subprocess.run([ADB,'-s',SERIAL,'shell',*(['am','start','-n','uz.wortschatz.internal/.MainActivity'] if args is None else ['input',*args])],capture_output=True,check=True,timeout=5)
   self.respond(200,b'{}','application/json')
  except Exception:self.respond(400,b'Invalid input','text/plain')
http.server.ThreadingHTTPServer(('127.0.0.1',PORT),Handler).serve_forever()
