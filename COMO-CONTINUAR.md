# UMBRA AI: como continuar em outro chat

Envie este ZIP no chat novo e diga: "Este é o projeto UMBRA AI, leia o COMO-CONTINUAR.md".

## O que tem aqui
- `www/index.html`: o app inteiro (login, Creative Studio, Ideias, Crescimento, Modelos, Contas dev, Integrações). Vira APK com Capacitor pelo GitHub Actions (`build-apk.yml`).
- `motor/umbra_motor/`: o motor em Python que faz os vídeos sem API.
  - `canal.py`: cria um canal inteiro a partir de um nicho (e se, dinheiro, sobrevivencia, misterio, historia, ciencia), em PT, EN ou ES. Gera nome, @, descrição, playlists, 10 vídeos com roteiro e prompt de narração, avatar, banner, capas e a prévia da página do canal.
  - `estilo_ese.py`: personagem de moletom e capas no estilo "E se?". Tem 4 estilos de banner: raios, faixa, noite e dividido.
  - `narracao.py`: gera o prompt de narração, importa o MP3/MP4 da sua narração, corta as falas pelas pausas e sincroniza as cenas.
  - `html_render.py` (20 modelos HTML) e `render.py` (personagens) fazem o vídeo.
  - `ideias.py`, `series.py`, `fabrica.py`, `upload.py`, `kit.py`, `ebook.py`, `voz.py` (ElevenLabs/Piper), `ia.py` (Coarena), `sfx.py`.
- `servidor/`: login, contas, Kiwify e YouTube (deploy no Render).
- `.github/workflows/`: build-apk, gerar-video, fabrica (3 por dia), kit-canal, canal-novo, montar-narracao.

## Capas (thumbs)
- `thumb.py` gera 3 opções de capa (para o "Testar e comparar" do YouTube) e uma capa vertical para Shorts. Elas saem do mesmo modelo usado no vídeo: a ferramenta fotografa os melhores momentos sem legenda, ajusta cor, contraste e nitidez e coloca o texto gigante onde ele não cobre o assunto.
- Para vídeos do motor de personagens, a capa sai das próprias cenas (`gerar_de_cenas`).
- Com `UMBRA_IMG_KEY` (qualquer IA de imagem compatível com OpenAI), a opção 1 vira uma arte desenhada só para aquele vídeo, no estilo dos canais "E se".

## Comandos úteis
```
cd motor
python -m umbra_motor.canal misterio --capas -o saida/canal          # canal completo + prévia
python -m umbra_motor.narracao prompt roteiro.txt                     # prompt para o ElevenLabs
python -m umbra_motor.narracao montar narracao.mp3 roteiro.txt -o video.mp4 --template 05 --formato vertical
```

## Chaves (NÃO estão no ZIP, por segurança)
Crie `motor/.env` e `servidor/.env` a partir dos arquivos `.env.example`. Coloque neles a chave da Coarena, do YouTube, do ElevenLabs e da Kiwify. No GitHub, cadastre as mesmas chaves em Settings > Secrets > Actions.

## Pendente
- Enviar ao GitHub (`git push` para alves1kzssantos-lang/UmbraAI). No chat anterior o acesso foi negado porque a conta do GitHub não estava conectada ao Claude. Conecte em claude.ai > Configurações > Conectores.
- Depois do push, o APK é gerado sozinho em Actions > Build APK.
