"""Servidor da UMBRA AI: login com senha, contas liberadas por compra na Kiwify (webhook) e sessão assinada.
Sem dependências externas (Python 3.10+). Rode: python servidor.py  (lê o .env)

Rotas
  POST /api/login        {"usuario", "senha"}            -> {"token", "usuario", "papel", "trocar_senha"}
  POST /api/senha        {"nova"}  (Bearer)              -> troca a senha
  GET  /api/eu           (Bearer)                        -> dados da conta
  GET  /api/admin/contas (Bearer, só dev)                -> lista de contas
  POST /webhook/kiwify?t=SEU_TOKEN                       -> compra aprovada libera; reembolso/chargeback/cancelamento bloqueia

  POST /api/registrar    {"usuario", "senha", "email"}   -> cria conta de teste (UMBRA_TESTE_DIAS, padrão 3 dias)
  POST /api/admin/conta  {"id", "dias"|"ilimitado"|"ativo"}  (só dev) -> define duração ou bloqueia
  POST /api/admin/excluir {"id"} (só dev)                -> apaga a conta
  POST /api/integracoes/kiwify {"client_id","client_secret","account_id"} (Bearer) -> conecta a Kiwify do cliente
  GET  /oauth/youtube?sessao=TOKEN                       -> conecta o canal do YouTube do cliente (OAuth Google)

Primeiro acesso de quem comprou: usuário = e-mail da compra, senha = código do pedido (order_id).
O app pede uma senha nova logo em seguida.
"""
import base64
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from envarquivo import carregar

carregar()
DB = os.environ.get("UMBRA_DB", "umbra.db")
SEGREDO = (os.environ.get("UMBRA_SESSION_SECRET") or secrets.token_hex(32)).encode()
TOKEN_WEBHOOK = os.environ.get("KIWIFY_WEBHOOK_TOKEN", "")
SESSAO_HORAS = 24 * 7
ITER = 240_000


# ---------- senhas e sessões ----------
def hash_senha(senha, sal=None):
    sal = sal or secrets.token_bytes(16)
    h = hashlib.pbkdf2_hmac("sha256", senha.encode(), sal, ITER)
    return "pbkdf2$%d$%s$%s" % (ITER, base64.b64encode(sal).decode(), base64.b64encode(h).decode())


def confere_senha(senha, guardado):
    try:
        _, it, sal, h = guardado.split("$")
        novo = hashlib.pbkdf2_hmac("sha256", senha.encode(), base64.b64decode(sal), int(it))
        return hmac.compare_digest(novo, base64.b64decode(h))
    except Exception:
        return False


def criar_sessao(uid):
    exp = int(time.time()) + SESSAO_HORAS * 3600
    corpo = f"{uid}.{exp}"
    sig = hmac.new(SEGREDO, corpo.encode(), hashlib.sha256).hexdigest()
    return f"{corpo}.{sig}"


def ler_sessao(tok):
    try:
        uid, exp, sig = tok.split(".")
        ok = hmac.compare_digest(sig, hmac.new(SEGREDO, f"{uid}.{exp}".encode(), hashlib.sha256).hexdigest())
        return int(uid) if ok and int(exp) > time.time() else None
    except Exception:
        return None


# ---------- banco ----------
def db():
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row
    return c


def iniciar():
    with db() as c:
        c.execute("""CREATE TABLE IF NOT EXISTS contas(
            id INTEGER PRIMARY KEY, usuario TEXT UNIQUE NOT NULL, senha TEXT NOT NULL, papel TEXT DEFAULT 'cliente',
            ativo INTEGER DEFAULT 1, trocar_senha INTEGER DEFAULT 0, plano TEXT, pedido TEXT, nome TEXT,
            criado REAL, atualizado REAL)""")
        cols = [r[1] for r in c.execute("PRAGMA table_info(contas)")]
        for col, tipo in (("email", "TEXT"), ("expira", "REAL"), ("kiwify", "TEXT"), ("youtube", "TEXT")):
            if col not in cols:
                c.execute(f"ALTER TABLE contas ADD COLUMN {col} {tipo}")
        c.execute("CREATE TABLE IF NOT EXISTS eventos(id INTEGER PRIMARY KEY, recebido REAL, tipo TEXT, pedido TEXT, corpo TEXT)")
        c.execute("CREATE TABLE IF NOT EXISTS tentativas(chave TEXT, quando REAL)")
        u, s = os.environ.get("UMBRA_DEV_USER"), os.environ.get("UMBRA_DEV_PASS")
        if u and s and not c.execute("SELECT 1 FROM contas WHERE usuario=?", (u,)).fetchone():
            c.execute("INSERT INTO contas(usuario,senha,papel,plano,criado,atualizado) VALUES(?,?,?,?,?,?)",
                      (u, hash_senha(s), "dev", "Studio", time.time(), time.time()))
            print("Conta dev criada:", u)


def bloqueado(chave, limite=8, janela=600):
    """Limita tentativas de login (8 a cada 10 minutos por usuário+IP)."""
    agora = time.time()
    with db() as c:
        c.execute("DELETE FROM tentativas WHERE quando < ?", (agora - janela,))
        n = c.execute("SELECT COUNT(*) FROM tentativas WHERE chave=?", (chave,)).fetchone()[0]
        c.execute("INSERT INTO tentativas VALUES(?,?)", (chave, agora))
    return n >= limite


# ---------- webhook Kiwify ----------
LIBERA = {"compra_aprovada", "order_approved", "paid", "subscription_renewed"}
BLOQUEIA = {"compra_reembolsada", "chargeback", "subscription_canceled", "order_refunded", "refunded", "chargedback"}


def processar_kiwify(corpo):
    ev = json.loads(corpo or "{}")
    tipo = (ev.get("webhook_event_type") or ev.get("trigger") or ev.get("order_status") or "").lower()
    pedido = str(ev.get("order_id") or ev.get("order_ref") or "")
    cli = ev.get("Customer") or ev.get("customer") or {}
    email = (cli.get("email") or "").strip().lower()
    nome = cli.get("full_name") or cli.get("first_name") or ""
    plano = ((ev.get("Product") or ev.get("product") or {}).get("product_name")) or "Pro"
    with db() as c:
        c.execute("INSERT INTO eventos(recebido,tipo,pedido,corpo) VALUES(?,?,?,?)", (time.time(), tipo, pedido, corpo[:20000]))
        if not email:
            return "sem e-mail"
        conta = c.execute("SELECT * FROM contas WHERE usuario=?", (email,)).fetchone()
        if tipo in LIBERA:
            if conta:
                c.execute("UPDATE contas SET ativo=1, plano=?, pedido=?, atualizado=? WHERE id=?", (plano, pedido, time.time(), conta["id"]))
            else:
                c.execute("INSERT INTO contas(usuario,senha,papel,trocar_senha,plano,pedido,nome,criado,atualizado) VALUES(?,?,?,?,?,?,?,?,?)",
                          (email, hash_senha(pedido), "cliente", 1, plano, pedido, nome, time.time(), time.time()))
            return "liberado"
        if tipo in BLOQUEIA and conta and conta["papel"] != "dev":
            c.execute("UPDATE contas SET ativo=0, atualizado=? WHERE id=?", (time.time(), conta["id"]))
            return "bloqueado"
    return "ignorado"


def assinatura_ok(qs, corpo):
    """Aceita o token na URL (?t=) e, quando a Kiwify mandar ?signature=, confere o HMAC-SHA1 do corpo."""
    if not TOKEN_WEBHOOK:
        return False
    if hmac.compare_digest(qs.get("t", [""])[0], TOKEN_WEBHOOK):
        return True
    sig = qs.get("signature", [""])[0]
    calc = hmac.new(TOKEN_WEBHOOK.encode(), corpo.encode(), hashlib.sha1).hexdigest()
    return bool(sig) and hmac.compare_digest(sig, calc)


import re as _re


def re_usuario(u):
    return bool(_re.fullmatch(r"[a-z0-9._@-]{3,40}", u))


def cifrar(txt):
    """Cifra simples (XOR com chave derivada do segredo da sessão) para guardar credenciais de clientes."""
    k = hashlib.sha256(SEGREDO + b"cofre").digest()
    b = txt.encode()
    return base64.b64encode(bytes(x ^ k[i % 32] for i, x in enumerate(b))).decode()


def decifrar(txt):
    k = hashlib.sha256(SEGREDO + b"cofre").digest()
    b = base64.b64decode(txt)
    return bytes(x ^ k[i % 32] for i, x in enumerate(b)).decode()


# ---------- YouTube OAuth (canal de cada cliente) ----------
GOOGLE_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
GOOGLE_SEGREDO = os.environ.get("GOOGLE_CLIENT_SECRET", "")
PUBLICO = os.environ.get("UMBRA_URL_PUBLICA", "http://localhost:8080")
ESCOPOS_YT = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"


# ---------- HTTP ----------
class App(BaseHTTPRequestHandler):
    server_version = "UMBRA"

    def _resp(self, cod, dados):
        b = json.dumps(dados, ensure_ascii=False).encode()
        self.send_response(cod)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", os.environ.get("UMBRA_CORS", "*"))
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def _corpo(self):
        n = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(min(n, 1_000_000)).decode("utf-8", "ignore") if n else ""

    def _conta(self):
        tok = (self.headers.get("Authorization") or "").replace("Bearer ", "")
        uid = ler_sessao(tok)
        if not uid:
            return None
        with db() as c:
            r = c.execute("SELECT * FROM contas WHERE id=? AND ativo=1", (uid,)).fetchone()
        if r and r["expira"] and r["expira"] < time.time() and r["papel"] != "dev":
            return None
        return r

    def do_OPTIONS(self):
        self._resp(204, {})

    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/":
            return self._resp(200, {"ok": True, "servico": "UMBRA AI"})
        conta = self._conta()
        if u.path == "/api/eu":
            if not conta:
                return self._resp(401, {"erro": "Faça login de novo."})
            d = {k: conta[k] for k in ("usuario", "papel", "plano", "nome", "trocar_senha", "expira")}
            d["kiwify"] = bool(conta["kiwify"])
            d["youtube"] = json.loads(conta["youtube"]).get("canal") if conta["youtube"] else None
            return self._resp(200, d)
        if u.path == "/api/admin/contas":
            if not conta or conta["papel"] != "dev":
                return self._resp(403, {"erro": "Só o desenvolvedor."})
            with db() as c:
                rows = c.execute("SELECT id,usuario,email,papel,ativo,plano,pedido,criado,expira,kiwify IS NOT NULL AS kiwify,youtube IS NOT NULL AS youtube FROM contas ORDER BY criado DESC LIMIT 1000").fetchall()
            return self._resp(200, [dict(r) for r in rows])
        if u.path == "/oauth/youtube":
            return self._oauth_inicio(parse_qs(u.query))
        if u.path == "/oauth/youtube/retorno":
            return self._oauth_retorno(parse_qs(u.query))
        self._resp(404, {"erro": "não encontrado"})

    def do_POST(self):
        u = urlparse(self.path)
        corpo = self._corpo()
        if u.path == "/webhook/kiwify":
            if not assinatura_ok(parse_qs(u.query), corpo):
                return self._resp(401, {"erro": "assinatura inválida"})
            try:
                return self._resp(200, {"ok": True, "acao": processar_kiwify(corpo)})
            except Exception as e:
                return self._resp(400, {"erro": str(e)[:200]})
        try:
            d = json.loads(corpo or "{}")
        except Exception:
            return self._resp(400, {"erro": "JSON inválido"})
        if u.path == "/api/login":
            usuario = str(d.get("usuario", "")).strip().lower()
            if bloqueado(usuario + "|" + self.client_address[0]):
                return self._resp(429, {"erro": "Muitas tentativas. Espere 10 minutos."})
            with db() as c:
                r = c.execute("SELECT * FROM contas WHERE usuario=?", (usuario,)).fetchone()
            if not r or not confere_senha(str(d.get("senha", "")), r["senha"]):
                return self._resp(401, {"erro": "Usuário ou senha incorretos."})
            if not r["ativo"]:
                return self._resp(403, {"erro": "Acesso suspenso. Fale com o suporte."})
            if r["expira"] and r["expira"] < time.time() and r["papel"] != "dev":
                return self._resp(403, {"erro": "Seu acesso expirou. Renove o plano para continuar."})
            return self._resp(200, {"token": criar_sessao(r["id"]), "usuario": r["usuario"], "papel": r["papel"],
                                    "plano": r["plano"], "trocar_senha": bool(r["trocar_senha"])})
        if u.path == "/api/registrar":
            usuario = str(d.get("usuario", "")).strip().lower()
            senha = str(d.get("senha", ""))
            if not re_usuario(usuario):
                return self._resp(400, {"erro": "Usuário com 3 a 40 letras, números, ponto, _ ou @."})
            if len(senha) < 8:
                return self._resp(400, {"erro": "A senha precisa ter pelo menos 8 caracteres."})
            if bloqueado("reg|" + self.client_address[0], limite=5, janela=3600):
                return self._resp(429, {"erro": "Muitas contas criadas agora. Tente mais tarde."})
            dias = float(os.environ.get("UMBRA_TESTE_DIAS", "3"))
            try:
                with db() as c:
                    cur = c.execute("INSERT INTO contas(usuario,senha,email,papel,plano,expira,criado,atualizado) VALUES(?,?,?,?,?,?,?,?)",
                                    (usuario, hash_senha(senha), str(d.get("email", ""))[:120], "cliente", "Teste",
                                     time.time() + dias * 86400, time.time(), time.time()))
                    uid = cur.lastrowid
            except sqlite3.IntegrityError:
                return self._resp(409, {"erro": "Esse usuário já existe."})
            return self._resp(200, {"token": criar_sessao(uid), "usuario": usuario, "papel": "cliente", "plano": "Teste",
                                    "expira": time.time() + dias * 86400})
        if u.path in ("/api/admin/conta", "/api/admin/excluir"):
            conta = self._conta()
            if not conta or conta["papel"] != "dev":
                return self._resp(403, {"erro": "Só o desenvolvedor."})
            alvo = int(d.get("id", 0))
            with db() as c:
                r = c.execute("SELECT * FROM contas WHERE id=?", (alvo,)).fetchone()
                if not r or r["papel"] == "dev":
                    return self._resp(400, {"erro": "Conta inválida."})
                if u.path == "/api/admin/excluir":
                    c.execute("DELETE FROM contas WHERE id=?", (alvo,))
                    return self._resp(200, {"ok": True, "acao": "excluída"})
                if d.get("ilimitado"):
                    c.execute("UPDATE contas SET expira=NULL, ativo=1, plano=COALESCE(?,plano), atualizado=? WHERE id=?", (d.get("plano"), time.time(), alvo))
                elif "dias" in d:
                    base = max(time.time(), r["expira"] or time.time())
                    c.execute("UPDATE contas SET expira=?, ativo=1, plano=COALESCE(?,plano), atualizado=? WHERE id=?",
                              (base + float(d["dias"]) * 86400, d.get("plano"), time.time(), alvo))
                if "ativo" in d:
                    c.execute("UPDATE contas SET ativo=?, atualizado=? WHERE id=?", (1 if d["ativo"] else 0, time.time(), alvo))
            return self._resp(200, {"ok": True})
        if u.path == "/api/integracoes/kiwify":
            conta = self._conta()
            if not conta:
                return self._resp(401, {"erro": "Faça login de novo."})
            cred = {k: str(d.get(k, "")).strip() for k in ("client_id", "client_secret", "account_id")}
            if not all(cred.values()):
                return self._resp(400, {"erro": "Preencha Client ID, Client Secret e Account ID."})
            try:
                from kiwify import Kiwify
                Kiwify(**cred).token()
            except Exception as e:
                return self._resp(400, {"erro": "A Kiwify recusou as credenciais: " + str(e)[:160]})
            with db() as c:
                c.execute("UPDATE contas SET kiwify=?, atualizado=? WHERE id=?", (cifrar(json.dumps(cred)), time.time(), conta["id"]))
            return self._resp(200, {"ok": True})
        if u.path == "/api/senha":
            conta = self._conta()
            nova = str(d.get("nova", ""))
            if not conta:
                return self._resp(401, {"erro": "Faça login de novo."})
            if len(nova) < 8:
                return self._resp(400, {"erro": "Use pelo menos 8 caracteres."})
            with db() as c:
                c.execute("UPDATE contas SET senha=?, trocar_senha=0, atualizado=? WHERE id=?", (hash_senha(nova), time.time(), conta["id"]))
            return self._resp(200, {"ok": True})
        self._resp(404, {"erro": "não encontrado"})

    def _html(self, cod, texto):
        b = f"<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><body style='background:#000;color:#f5f5f7;font-family:-apple-system,Inter,sans-serif;display:grid;place-items:center;height:90vh;text-align:center'><div><h2>{texto}</h2><p>Pode voltar para o app UMBRA.</p></div>".encode()
        self.send_response(cod)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def _oauth_inicio(self, qs):
        uid = ler_sessao(qs.get("sessao", [""])[0])
        if not uid:
            return self._html(401, "Sessão inválida. Entre no app de novo.")
        if not GOOGLE_ID:
            return self._html(500, "O YouTube ainda não foi configurado no servidor.")
        from urllib.parse import urlencode
        estado = criar_sessao(uid)
        url = "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode({
            "client_id": GOOGLE_ID, "redirect_uri": PUBLICO + "/oauth/youtube/retorno", "response_type": "code",
            "scope": ESCOPOS_YT, "access_type": "offline", "prompt": "consent", "state": estado})
        self.send_response(302)
        self.send_header("Location", url)
        self.end_headers()

    def _oauth_retorno(self, qs):
        uid = ler_sessao(qs.get("state", [""])[0])
        code = qs.get("code", [""])[0]
        if not uid or not code:
            return self._html(400, "Conexão cancelada.")
        import urllib.request
        from urllib.parse import urlencode
        try:
            req = urllib.request.Request("https://oauth2.googleapis.com/token", method="POST", data=urlencode({
                "code": code, "client_id": GOOGLE_ID, "client_secret": GOOGLE_SEGREDO,
                "redirect_uri": PUBLICO + "/oauth/youtube/retorno", "grant_type": "authorization_code"}).encode())
            tok = json.load(urllib.request.urlopen(req, timeout=30))
            ch = urllib.request.Request("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
                                        headers={"Authorization": "Bearer " + tok["access_token"]})
            itens = json.load(urllib.request.urlopen(ch, timeout=30)).get("items", [])
            canal = itens[0]["snippet"]["title"] if itens else "canal conectado"
        except Exception as e:
            return self._html(400, "Não foi possível conectar: " + str(e)[:120])
        with db() as c:
            c.execute("UPDATE contas SET youtube=?, atualizado=? WHERE id=?",
                      (json.dumps({"canal": canal, "refresh": cifrar(tok.get("refresh_token", ""))}), time.time(), uid))
        return self._html(200, f"YouTube conectado: {canal}")

    def log_message(self, fmt, *a):
        print("%s %s" % (self.address_string(), fmt % a))


if __name__ == "__main__":
    iniciar()
    porta = int(os.environ.get("PORT", 8080))
    print(f"UMBRA servidor em :{porta}")
    ThreadingHTTPServer(("0.0.0.0", porta), App).serve_forever()
