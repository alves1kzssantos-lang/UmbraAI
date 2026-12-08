# Servidor UMBRA (login, contas e Kiwify)

Sem dependências: só Python 3.10+.

```bash
cp .env.example .env   # preencha
python servidor.py
```

## O que faz
- Login com senha (PBKDF2), sessão assinada de 7 dias e limite de tentativas.
- **Criar conta** pelo app: começa com `UMBRA_TESTE_DIAS` dias de teste.
- Painel **Contas (dev)** no app: lista todas as contas, define a duração (+7, +30, +1 ano, ilimitado), bloqueia, reativa e exclui.
- **Webhook Kiwify**: compra aprovada libera o acesso (usuário = e-mail, primeira senha = código do pedido); reembolso, chargeback e cancelamento bloqueiam.
- **Integrações do cliente**: cada cliente conecta a própria Kiwify e o próprio canal do YouTube (OAuth do Google).

## Colocar no ar (grátis, pelo celular)
1. Crie uma conta em render.com e escolha **New → Web Service** apontando para este repositório, pasta `servidor`.
2. Comando de início: `python servidor.py`. Em **Environment**, cole as variáveis do `.env`.
3. Copie o endereço (ex.: `https://umbra.onrender.com`) para `UMBRA_URL_PUBLICA` e para o app (Configurações → Servidor UMBRA).
4. Na Kiwify, crie o webhook com a URL `https://SEU-ENDERECO/webhook/kiwify?t=SEU_KIWIFY_WEBHOOK_TOKEN` e os eventos de compra aprovada, reembolso, chargeback e cancelamento.
5. YouTube dos clientes: no Google Cloud, crie um ID do cliente OAuth (Aplicativo da Web) com o redirecionamento `https://SEU-ENDERECO/oauth/youtube/retorno` e preencha `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`.

No plano grátis do Render o disco é apagado a cada novo deploy: para guardar as contas de vez, adicione um disco persistente e aponte `UMBRA_DB` para ele.

As credenciais dos clientes ficam embaralhadas no banco com a chave da sessão; para produção com muitos clientes, troque por criptografia forte (ex.: biblioteca `cryptography`).
