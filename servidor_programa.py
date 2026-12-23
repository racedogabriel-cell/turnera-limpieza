import base64
import json
import os
import re
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
PUB_OK = re.compile(r"^[A-Za-z0-9_-]{2,40}$")
LANG_OK = re.compile(r"^[A-Za-z]{1,3}$")
CDN_OK = re.compile(r"^https://[a-z0-9.-]*jw-cdn\.org/", re.I)


def bajar(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read()


def programa_publico(pub, lang):
    meta_url = (
        "https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS"
        "?output=json&pub={}&fileformat=RTF&alllangs=0&langwritten={}"
    ).format(urllib.parse.quote(pub), urllib.parse.quote(lang))
    meta = json.loads(bajar(meta_url).decode("utf-8"))
    lista = (((meta.get("files") or {}).get(lang) or {}).get("RTF")) or []
    archivos = []
    for item in lista:
        archivo = item.get("file") or {}
        url = archivo.get("url") or ""
        mime = str(item.get("mimetype") or "")
        titulo = str(item.get("title") or "")
        if not url or "zip" in mime:
            continue
        if re.search(r"informaci[oó]n para los asistentes", titulo, re.I):
            continue
        if not CDN_OK.match(url):
            continue
        archivos.append({
            "titulo": titulo,
            "rtf": base64.b64encode(bajar(url)).decode("ascii")
        })
    if not archivos:
        raise RuntimeError("No hay programa en RTF")
    return {
        "ok": True,
        "pub": pub,
        "lang": lang,
        "titulo": meta.get("pubName") or pub,
        "archivos": archivos
    }


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/programa":
            self.api_programa(urllib.parse.parse_qs(parsed.query))
            return
        return super().do_GET()

    def api_programa(self, qs):
        pub = (qs.get("pub") or [""])[0].strip()
        lang = (qs.get("lang") or ["S"])[0].strip().upper()
        try:
            if not PUB_OK.match(pub) or not LANG_OK.match(lang):
                raise RuntimeError("Publicación inválida")
            cuerpo = programa_publico(pub, lang)
            codigo = 200
        except Exception as err:
            cuerpo = {"ok": False, "mensaje": str(err)}
            codigo = 400
        data = json.dumps(cuerpo, ensure_ascii=False).encode("utf-8")
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, fmt, *args):
        print("[%s] %s" % (self.log_date_time_string(), fmt % args))


if __name__ == "__main__":
    os.chdir(ROOT)
    servidor = ThreadingHTTPServer(("127.0.0.1", 8765), Handler)
    print("Servidor en http://127.0.0.1:8765/")
    servidor.serve_forever()
