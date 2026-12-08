"""Claude como cérebro do motor (roteiros, títulos, descrições), pelo Claude Agent SDK.

Ativa quando existe ANTHROPIC_API_KEY. Ordem de uso:
  1. claude-agent-sdk (pip install claude-agent-sdk) — o mesmo agente do Claude Code, sem ferramentas,
     um turno só, só texto;
  2. se o SDK não estiver instalado, a API de Mensagens da Anthropic direto (sem dependências).

Variáveis: ANTHROPIC_API_KEY, UMBRA_CLAUDE_MODEL (padrão claude-sonnet-5-5).
"""
import json
import os
import urllib.request

MODELO_PADRAO = "claude-sonnet-5-5"


def ativo():
    return bool(os.environ.get("ANTHROPIC_API_KEY"))


def _modelo():
    return os.environ.get("UMBRA_CLAUDE_MODEL", MODELO_PADRAO)


async def _via_sdk(prompt, sistema):
    from claude_agent_sdk import AssistantMessage, ClaudeAgentOptions, TextBlock, query
    opcoes = dict(system_prompt=sistema or "Você é roteirista de canais de animação do YouTube.", max_turns=1,
                  allowed_tools=[])
    try:
        opts = ClaudeAgentOptions(model=_modelo(), **opcoes)
    except TypeError:  # versões sem o campo model
        opts = ClaudeAgentOptions(**opcoes)
    partes = []
    async for msg in query(prompt=prompt, options=opts):
        if isinstance(msg, AssistantMessage):
            partes += [b.text for b in msg.content if isinstance(b, TextBlock)]
    return "".join(partes).strip()


def _via_api(prompt, sistema, max_tokens, temperatura):
    corpo = {"model": _modelo(), "max_tokens": max_tokens or 4096, "temperature": min(1.0, temperatura),
             "messages": [{"role": "user", "content": prompt}]}
    if sistema:
        corpo["system"] = sistema
    req = urllib.request.Request("https://api.anthropic.com/v1/messages", data=json.dumps(corpo).encode(), method="POST",
                                 headers={"x-api-key": os.environ["ANTHROPIC_API_KEY"], "anthropic-version": "2023-06-01",
                                          "content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        d = json.load(r)
    return "".join(b.get("text", "") for b in d.get("content", []) if b.get("type") == "text").strip()


def chat(prompt, sistema=None, temperatura=0.8, max_tokens=None, **_):
    """Mesmo formato do ia.chat: devolve o texto ou None quando o Claude não está configurado."""
    if not ativo():
        return None
    try:
        import anyio
        texto = anyio.run(_via_sdk, prompt, sistema)
        if texto:
            return texto
    except ImportError:
        pass
    except Exception as e:  # SDK presente mas falhou (CLI, rede): tenta a API direto
        print("Claude Agent SDK falhou, usando a API direto:", str(e)[:160])
    return _via_api(prompt, sistema, max_tokens, temperatura)
