"""
UMBRA · Agente de desenvolvimento do motor (Claude Agent SDK)
https://github.com/anthropics/claude-agent-sdk-python

O que ele faz, sozinho, dentro do repositório:
  revisar  -> três subagentes leem o motor (personagens/animação, cenas/câmera, render/áudio) e caçam bugs
  testar   -> gera vídeos de teste com o motor offline (tools/agente/teste_motor.js) e lê o relatório de qualidade
  corrigir -> aplica correções nos bugs confirmados e roda o teste de novo
  tudo     -> revisar + testar + corrigir

O app (APK) NÃO usa isto: o motor do app é 100% offline. Este agente é só para evoluir o código.
Precisa de ANTHROPIC_API_KEY no ambiente (no GitHub: Settings > Secrets > Actions).

Uso:  pip install -r tools/agente/requirements.txt
      python tools/agente/agente_motor.py tudo
"""
import sys
import pathlib
import anyio
from claude_agent_sdk import (
    query, ClaudeAgentOptions, AgentDefinition,
    AssistantMessage, TextBlock, ResultMessage,
)

RAIZ = pathlib.Path(__file__).resolve().parents[2]
MOTOR = "www/motor"

REGRAS = f"""
Você é engenheiro sênior do UMBRA AI, um app Android (Capacitor) que gera vídeos animados para canais dark.
O motor roda em JavaScript no próprio celular, offline, em {MOTOR}/ (Canvas 2D + WebCodecs + mp4-muxer).
Arquivos principais: cerebro.js (roteiro -> cenas), cena.js (quadro), skins.js + pro.js (personagens),
m_anima.js (câmera/transições), m_impacto.js + som.js (efeitos sonoros), estudio.js (render), qualidade.js (controle de qualidade),
escritor.js (roteirista offline), moldes.js (moldes de edição), extras.js (legendas e layouts).
Regras: nunca quebrar o que funciona; nada de APIs pagas por vídeo; sem música por padrão (só efeitos);
Android 10 a 15 (WebView Chromium); desempenho importa (celular intermediário).
Responda em português do Brasil.
"""

AGENTES = {
    "personagens": AgentDefinition(
        description="Revisa personagens e animação corporal (skins.js, pro.js, boneco.js, personagem.js).",
        prompt=REGRAS + "Procure: membros que se cruzam com a cabeça, poses quebradas, transição de pose com tranco, "
        "boca fora de sincronia, contorno inconsistente, custo de desenho alto por quadro. Liste bugs com arquivo:linha e correção.",
        tools=["Read", "Grep", "Glob"], model="sonnet"),
    "cenas": AgentDefinition(
        description="Revisa inteligência de cenas, câmera e transições (cerebro.js, cena.js, m_anima.js, moldes.js).",
        prompt=REGRAS + "Procure: cenário repetido, cena vazia, câmera com salto entre cenas, borda vazia em panorâmica, "
        "legenda fora da zona segura de Shorts/TikTok/Reels, transição que pisca. Liste bugs com arquivo:linha e correção.",
        tools=["Read", "Grep", "Glob"], model="sonnet"),
    "render": AgentDefinition(
        description="Revisa renderização, áudio e exportação (estudio.js, exportar.js, som.js, m_impacto.js, qualidade.js).",
        prompt=REGRAS + "Procure: dessincronia áudio/vídeo, fps errado, vazamento de memória (canvas, URL.createObjectURL), "
        "codec não suportado no Android, áudio clipando, relatório de qualidade incorreto. Liste bugs com arquivo:linha e correção.",
        tools=["Read", "Grep", "Glob"], model="sonnet"),
}

PEDIDOS = {
    "revisar": "Use os três subagentes (personagens, cenas, render) em paralelo para revisar o motor. "
               "Depois junte tudo num relatório único em tools/agente/RELATORIO.md, só com bugs confirmados lendo o código, "
               "ordenados por gravidade.",
    "testar": "Rode `node tools/agente/teste_motor.js` (gera vídeos de teste com o motor offline e imprime o relatório "
              "de qualidade em JSON). Leia o resultado e acrescente em tools/agente/RELATORIO.md uma seção 'Teste real'.",
    "corrigir": "Leia tools/agente/RELATORIO.md e corrija, no código, os bugs confirmados de gravidade alta e média. "
                "Uma correção pequena e segura por bug. Depois rode `node tools/agente/teste_motor.js` de novo e confirme "
                "que nada quebrou. Registre o que mudou no fim do relatório.",
}
PEDIDOS["tudo"] = " ".join([PEDIDOS["revisar"], "Em seguida:", PEDIDOS["testar"], "Por fim:", PEDIDOS["corrigir"]])


async def rodar(modo: str) -> int:
    opcoes = ClaudeAgentOptions(
        cwd=str(RAIZ),
        system_prompt=REGRAS,
        agents=AGENTES,
        allowed_tools=["Read", "Grep", "Glob", "Bash", "Edit", "Write", "Task"],
        permission_mode="acceptEdits",
        max_turns=80,
    )
    erro = 0
    async for msg in query(prompt=PEDIDOS[modo], options=opcoes):
        if isinstance(msg, AssistantMessage):
            for bloco in msg.content:
                if isinstance(bloco, TextBlock):
                    print(bloco.text, flush=True)
        elif isinstance(msg, ResultMessage):
            custo = f" · US$ {msg.total_cost_usd:.2f}" if msg.total_cost_usd else ""
            print(f"\n== fim: {msg.subtype} · {msg.num_turns} turnos{custo}")
            erro = 1 if msg.is_error else 0
    return erro


if __name__ == "__main__":
    modo = sys.argv[1] if len(sys.argv) > 1 else "revisar"
    if modo not in PEDIDOS:
        sys.exit(f"modo desconhecido: {modo}. Use: {', '.join(PEDIDOS)}")
    sys.exit(anyio.run(rodar, modo))
