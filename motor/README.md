# UMBRA Motor

Motor em Python que transforma um roteiro em vídeo animado com bonecos palito 2D. Não usa nenhuma API.

- **Cérebro por regras** (`cerebro.py`): divide o roteiro em cenas e escolhe pose, objeto, efeito e enquadramento a partir das palavras do texto.
- **Bonecos** (`boneco.py`): 10 poses (em pé, falando, apontando, comemorando, pensando, triste, surpreso, andando, correndo, braços cruzados) com expressões e boca sincronizada.
- **Objetos** (`objetos.py`): dinheiro, moedas, gráfico subindo e caindo, prédio, lâmpada, interrogação, exclamação, relógio, celular, caixa, coração, globo, cartas.
- **Efeitos** (`efeitos.py`): os 24 efeitos da [Biblioteca de Motion apenasdouglas](https://github.com/apenasdouglas/ai-motion-library) (MIT), como pop in, count-up, word reveal, highlight, punch zoom e draw-on.
- **Voz offline** (`voz.py`): narração neural com Piper, grátis.
- **Formatos**: longo 1920x1080 e Shorts 1080x1920. **Temas**: papel, umbra, lousa.
- **Estilo cartoon** (`personagem.py`): cabeça preta brilhante, olhos grandes, roupa e acessório (bandana, boné, chapéu, gorro, óculos). Elenco pronto: herói, amigo, sábio, cientista, aventureira, vilão.
- **Cenários** (`cenarios.py`): praia/ilha, cidade, cidade zumbi, noite, floresta, neve, deserto, casa, escritório, espaço, fundo do mar, montanha, caverna, céu e escola. Inclui modo noite e HUD "DIA 07 / 100" com barras de fome, sede e energia.
- **Séries** (`series.py`): plano "Dia 1 ao Dia 100" com 10 fórmulas de gancho, roteiro de cada dia e 3 Shorts por episódio. Português, inglês e espanhol.
- **Kit do canal** (`kit.py`): sugestões de nome, avatar, banner com área segura e capas com título grande e círculo vermelho.
- **E-book** (`ebook.py`): guia da série em PDF com a marca UMBRA.
- **Fábrica** (`fabrica.py`): produz o episódio do dia, os Shorts e a capa, e agenda no YouTube (`upload.py`) no horário do público.

Créditos de ideias (licença MIT): ai-motion-library (apenasdouglas), youtube-agentic-ai-studio (raunakpatil), otopilot (wj-sidiss), claude-stickman-shorts (SyedBahjat), youtube-automation-agent (darkzOGx).

## Automação no GitHub

| Botão em Actions | O que faz |
|---|---|
| **Gerar vídeo** | Um vídeo a partir de um roteiro colado |
| **Fábrica diária** | Todo dia às 06:17: episódio + 3 Shorts + capa de cada canal em `canais/`, e agenda no YouTube se as chaves existirem |
| **Kit do canal e e-book** | Avatar, banner, capas e e-book PDF |

Secrets (Settings → Secrets and variables → Actions):
- `UMBRA_API_BASE`, `UMBRA_API_KEY`, `UMBRA_MODEL`: IA dos roteiros (ex.: Coarena `https://coarena.ai/api/v1`). Sem elas, usa modelos prontos.
- `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`: upload no YouTube. Projetos de API não verificados pelo Google só publicam como privado até passar na auditoria.

## Gerar pelo celular (GitHub)

1. Aba **Actions** → **Gerar vídeo** → **Run workflow**.
2. Cole o roteiro, escolha formato e tema e confirme.
3. Em alguns minutos o MP4 aparece em **Releases**.

Outra forma: editar `motor/roteiros/proximo.txt` e salvar. O vídeo é gerado sozinho.

## No computador

```bash
pip install -r requirements.txt
./baixar_voz.sh
python -m umbra_motor exemplos/nintendo.txt -o video.mp4 --formato shorts --tema umbra
python -m umbra_motor exemplos/nintendo.txt --plano   # mostra o que o cérebro decidiu
```

Para controlar cada cena, use um `.json`: `[{"texto": "...", "pose": "surpreso", "objeto": "dinheiro", "layout": "boneco_objeto"}]`.
