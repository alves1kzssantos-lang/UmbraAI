"""Cliente de IA do motor, preparado para volume: Coarena por padrão (grátis, compatível com OpenAI),
várias chaves em rodízio, limite de pedidos por minuto e de pedidos ao mesmo tempo, novas tentativas
com espera crescente, respeito ao Retry-After, provedores reserva, cache em disco e escolha automática
de modelo.

Configuração (motor/.env ou Secrets do GitHub):
  UMBRA_API_BASE   padrão https://coarena.ai/api/v1
  UMBRA_API_KEY    uma chave ou várias separadas por vírgula (rodízio automático)
  UMBRA_MODEL      vazio = escolhe sozinho pela lista /models
  UMBRA_RPM        pedidos por minuto por chave (padrão 30, o limite grátis da Coarena)
  UMBRA_PARALELO   pedidos ao mesmo tempo por chave (padrão 2)
  UMBRA_RESERVA    provedores reserva: "base|chave|modelo;base|chave|modelo"
  UMBRA_CACHE      pasta do cache (padrão motor/.cache/ia); "0" desliga
"""
import hashlib
import json
import os
import random
import threading
import time
import urllib.error
import urllib.request

COARENA = "https://coarena.ai/api/v1"
PREFERIDOS = ("claude", "gpt", "gemini", "llama", "qwen", "deepseek", "mistral")


class IAErro(Exception):
    pass


class _Limite:
    """Janela de 60 s com no máximo `rpm` pedidos e `paralelo` ao mesmo tempo."""

    def __init__(self, rpm, paralelo):
        self.rpm, self.trava, self.marcas = max(1, rpm), threading.Lock(), []
        self.sem = threading.BoundedSemaphore(max(1, paralelo))
        self.pausa_ate = 0.0

    def entrar(self):
        self.sem.acquire()
        while True:
            with self.trava:
                agora = time.time()
                self.marcas = [m for m in self.marcas if agora - m < 60]
                espera = max(self.pausa_ate - agora, 0)
                if not espera and len(self.marcas) < self.rpm:
                    self.marcas.append(agora)
                    return
                if not espera:
                    espera = 60 - (agora - self.marcas[0]) + 0.05
            time.sleep(min(espera, 5))

    def sair(self):
        self.sem.release()

    def pausar(self, segundos):
        with self.trava:
            self.pausa_ate = max(self.pausa_ate, time.time() + segundos)


class Provedor:
    def __init__(self, base, chave, modelo="", rpm=30, paralelo=2):
        self.base, self.chave, self.modelo = base.rstrip("/"), chave, modelo
        self.limite = _Limite(rpm, paralelo)
        self.falhas = 0

    def _req(self, caminho, corpo=None, timeout=120):
        r = urllib.request.Request(self.base + caminho, data=json.dumps(corpo).encode() if corpo else None,
                                   method="POST" if corpo else "GET",
                                   headers={"Content-Type": "application/json", "Authorization": "Bearer " + self.chave,
                                            "User-Agent": "umbra-motor/1"})
        with urllib.request.urlopen(r, timeout=timeout) as resp:
            return json.load(resp)

    def escolher_modelo(self):
        if self.modelo:
            return self.modelo
        dados = self._req("/models", timeout=30)
        ids = [m.get("id") if isinstance(m, dict) else m for m in dados.get("data", dados.get("models", []))]
        ids = [str(i).replace("models/", "") for i in ids if i]
        if not ids:
            raise IAErro("o provedor não listou nenhum modelo")
        ids.sort(key=lambda i: next((k for k, p in enumerate(PREFERIDOS) if p in i.lower()), 99))
        self.modelo = ids[0]
        return self.modelo


class IA:
    def __init__(self):
        rpm = int(os.environ.get("UMBRA_RPM", "30"))
        par = int(os.environ.get("UMBRA_PARALELO", "2"))
        base = os.environ.get("UMBRA_API_BASE") or COARENA
        modelo = os.environ.get("UMBRA_MODEL", "")
        chaves = [c.strip() for c in os.environ.get("UMBRA_API_KEY", "").split(",") if c.strip()]
        self.provedores = [Provedor(base, c, modelo, rpm, par) for c in chaves]
        for item in filter(None, os.environ.get("UMBRA_RESERVA", "").split(";")):
            partes = (item.split("|") + ["", "", ""])[:3]
            if partes[0] and partes[1]:
                self.provedores.append(Provedor(partes[0], partes[1], partes[2], rpm, par))
        self.vez = 0
        self.trava = threading.Lock()
        c = os.environ.get("UMBRA_CACHE", os.path.join(os.path.dirname(__file__), "..", ".cache", "ia"))
        self.cache = None if c == "0" else c
        self.uso = {"pedidos": 0, "cache": 0, "tentativas": 0, "erros": 0}

    @property
    def ativa(self):
        return bool(self.provedores)

    def _proximo(self):
        with self.trava:
            vivos = [p for p in self.provedores if p.falhas < 5] or self.provedores
            p = vivos[self.vez % len(vivos)]
            self.vez += 1
            return p

    def _cache_arq(self, chave):
        return os.path.join(self.cache, chave[:2], chave + ".json")

    def chat(self, prompt, sistema=None, temperatura=0.8, max_tokens=None, usar_cache=True, tentativas=6):
        if not self.ativa:
            return None
        msgs = ([{"role": "system", "content": sistema}] if sistema else []) + [{"role": "user", "content": prompt}]
        chave = hashlib.sha256(json.dumps([msgs, temperatura, max_tokens], ensure_ascii=False).encode()).hexdigest()
        if self.cache and usar_cache and os.path.exists(self._cache_arq(chave)):
            self.uso["cache"] += 1
            with open(self._cache_arq(chave), encoding="utf-8") as f:
                return json.load(f)["texto"]
        ultimo = None
        for n in range(tentativas):
            p = self._proximo()
            p.limite.entrar()
            try:
                self.uso["tentativas"] += 1
                corpo = {"model": p.escolher_modelo(), "messages": msgs, "temperature": temperatura}
                if max_tokens:
                    corpo["max_tokens"] = max_tokens
                r = p._req("/chat/completions", corpo)
                texto = (r.get("choices") or [{}])[0].get("message", {}).get("content")
                if not texto:
                    raise IAErro("resposta vazia")
                p.falhas = 0
                self.uso["pedidos"] += 1
                if self.cache and usar_cache:
                    os.makedirs(os.path.dirname(self._cache_arq(chave)), exist_ok=True)
                    with open(self._cache_arq(chave), "w", encoding="utf-8") as f:
                        json.dump({"texto": texto, "modelo": corpo["model"], "quando": time.time()}, f, ensure_ascii=False)
                return texto.strip()
            except urllib.error.HTTPError as e:
                ultimo = f"HTTP {e.code}"
                if e.code in (401, 403):
                    p.falhas = 99  # chave inválida: sai do rodízio
                elif e.code == 429 or e.code >= 500:
                    ra = e.headers.get("Retry-After")
                    espera = float(ra) if ra and ra.replace(".", "").isdigit() else min(60, 2 ** n + random.random())
                    p.limite.pausar(espera)
                    p.falhas += 1
                elif e.code == 400 and p.modelo and not os.environ.get("UMBRA_MODEL"):
                    p.modelo = ""  # modelo saiu do ar: escolhe outro
                else:
                    p.falhas += 1
            except (urllib.error.URLError, TimeoutError, IAErro, ValueError) as e:
                ultimo = str(e)
                p.falhas += 1
                time.sleep(min(30, 2 ** n * 0.5 + random.random()))
            finally:
                p.limite.sair()
        self.uso["erros"] += 1
        raise IAErro(f"IA indisponível depois de {tentativas} tentativas ({ultimo})")

    def lote(self, prompts, **kw):
        """Vários pedidos em paralelo respeitando os limites de cada chave. Devolve na mesma ordem."""
        from concurrent.futures import ThreadPoolExecutor
        n = max(1, sum(p.limite.sem._value for p in self.provedores))
        with ThreadPoolExecutor(max_workers=n) as ex:
            return list(ex.map(lambda pr: self._seguro(pr, **kw), prompts))

    def _seguro(self, prompt, **kw):
        try:
            return self.chat(prompt, **kw)
        except IAErro:
            return None


_ia = None


def cliente():
    global _ia
    if _ia is None:
        _ia = IA()
    return _ia


def chat(prompt, **kw):
    """Atalho: devolve o texto ou None quando não há chave configurada.
    Com ANTHROPIC_API_KEY o Claude (Agent SDK) escreve; se falhar, cai para os provedores compatíveis com OpenAI."""
    from . import claude
    if claude.ativo():
        try:
            texto = claude.chat(prompt, **kw)
            if texto:
                return texto
        except Exception as e:
            print("Claude indisponível, usando o provedor reserva:", str(e)[:160])
    c = cliente()
    if not c.ativa:
        return None
    return c.chat(prompt, **kw)
