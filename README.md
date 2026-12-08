# UMBRA AI

Plataforma de criação com IA, visual ALL BLACK, em app Android.

| Pasta | O que é |
|---|---|
| `www/` | O app: login, Creative Studio, Vibecoding Studio, Ideias, 20 modelos animados, contas (dev), planos e configurações |
| `motor/` | Motor de vídeo em Python: bonecos palito e cartoon, 11 cenários, HUD, 24 efeitos, legendas, voz offline, séries, kit do canal, e-book, fábrica diária e upload no YouTube |
| `servidor/` | Login com senha, criação de contas, painel do dev, webhook e API da Kiwify, YouTube dos clientes |
| `.github/workflows/` | APK automático, Gerar vídeo, Fábrica diária e Kit do canal |

## Baixar o APK
Aba **Releases** → arquivo `UMBRA-AI-....apk`. Cada envio para a `main` gera um APK novo.

## Chaves
Nada de chave vai para o GitHub. Use `servidor/.env` e `motor/.env` (veja os `.env.example`) e, nos workflows, **Settings → Secrets and variables → Actions**.
