"""Cliente da API pública da Kiwify (v1): token OAuth com cache e renovação, vendas e webhooks.

Lê as credenciais do ambiente (.env): KIWIFY_CLIENT_ID, KIWIFY_CLIENT_SECRET, KIWIFY_ACCOUNT_ID.
Documentação: https://docs.kiwify.com.br
"""
import json
import os
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = "https://public-api.kiwify.com/v1"


class KiwifyErro(Exception):
    def __init__(self, status, msg):
        super().__init__(f"Kiwify {status}: {msg}")
        self.status = status


class Kiwify:
    def __init__(self, client_id=None, client_secret=None, account_id=None):
        self.client_id = client_id or os.environ["KIWIFY_CLIENT_ID"]
        self.client_secret = client_secret or os.environ["KIWIFY_CLIENT_SECRET"]
        self.account_id = account_id or os.environ["KIWIFY_ACCOUNT_ID"]
        self._token, self._expira = None, 0.0
        self._trava = threading.Lock()

    # ---------- autenticação ----------
    def token(self, forcar=False):
        """Bearer token com cache; renova 5 minutos antes de expirar (a Kiwify dá 24 h)."""
        with self._trava:
            if not forcar and self._token and time.time() < self._expira - 300:
                return self._token
            corpo = urllib.parse.urlencode({"client_id": self.client_id, "client_secret": self.client_secret}).encode()
            req = urllib.request.Request(BASE + "/oauth/token", data=corpo, method="POST",
                                         headers={"Content-Type": "application/x-www-form-urlencoded"})
            dados = self._enviar(req)
            self._token = dados["access_token"]
            self._expira = time.time() + int(dados.get("expires_in", 86400))
            return self._token

    def _enviar(self, req, tentativas=3):
        for i in range(tentativas):
            try:
                with urllib.request.urlopen(req, timeout=30) as r:
                    txt = r.read().decode() or "{}"
                    return json.loads(txt)
            except urllib.error.HTTPError as e:
                msg = e.read().decode(errors="ignore")[:300]
                if e.code == 429 or e.code >= 500:  # limite ou instabilidade: espera e tenta de novo
                    time.sleep(2 ** i)
                    continue
                raise KiwifyErro(e.code, msg)
            except urllib.error.URLError as e:
                if i == tentativas - 1:
                    raise KiwifyErro(0, f"sem conexão ({e.reason})")
                time.sleep(2 ** i)
        raise KiwifyErro(429, "muitas tentativas")

    def _get(self, caminho, params=None, metodo="GET", corpo=None):
        url = BASE + caminho + ("?" + urllib.parse.urlencode(params) if params else "")
        for renovou in (False, True):
            req = urllib.request.Request(url, method=metodo, data=json.dumps(corpo).encode() if corpo else None, headers={
                "Authorization": "Bearer " + self.token(forcar=renovou),
                "x-kiwify-account-id": self.account_id,
                "Content-Type": "application/json"})
            try:
                return self._enviar(req)
            except KiwifyErro as e:
                if e.status == 401 and not renovou:  # token expirou antes da hora: renova uma vez
                    continue
                raise

    # ---------- endpoints ----------
    def conta(self):
        return self._get("/account-details")

    def produtos(self, pagina=1, por_pagina=50):
        return self._get("/products", {"page_number": pagina, "page_size": por_pagina})

    def vendas(self, inicio, fim, status=None, pagina=1, por_pagina=100):
        """Vendas no período (datas 'AAAA-MM-DD'; a Kiwify limita o intervalo a 90 dias)."""
        p = {"start_date": inicio, "end_date": fim, "page_number": pagina, "page_size": por_pagina}
        if status:
            p["status"] = status  # ex.: paid, refunded, waiting_payment
        return self._get("/sales", p)

    def venda(self, order_id):
        return self._get(f"/sales/{order_id}")

    def vendas_aprovadas(self, inicio, fim):
        pagina, out = 1, []
        while True:
            r = self.vendas(inicio, fim, "paid", pagina)
            itens = r.get("data", [])
            out += itens
            if len(itens) < 100:
                return out
            pagina += 1

    def criar_webhook(self, url, token, nome="UMBRA AI", produtos="all",
                      gatilhos=("compra_aprovada", "compra_reembolsada", "chargeback", "subscription_canceled", "subscription_renewed")):
        return self._get("/webhooks", metodo="POST", corpo={"name": nome, "url": url, "products": produtos,
                                                            "triggers": list(gatilhos), "token": token})

    def webhooks(self):
        return self._get("/webhooks")


if __name__ == "__main__":
    import sys
    from envarquivo import carregar
    carregar()
    k = Kiwify()
    if len(sys.argv) > 1 and sys.argv[1] == "vendas":
        print(json.dumps(k.vendas(sys.argv[2], sys.argv[3], "paid"), ensure_ascii=False, indent=1)[:3000])
    else:
        print("Token OK:", k.token()[:12] + "…")
        print(json.dumps(k.conta(), ensure_ascii=False, indent=1)[:1500])
