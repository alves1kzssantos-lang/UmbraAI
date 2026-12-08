"""Upload agendado no YouTube pela API oficial (YouTube Data API v3).

Credenciais por variáveis de ambiente (no GitHub, como Secrets):
  YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN

Atenção: projetos de API não verificados pelo Google só conseguem publicar como privado.
Para agendar público, peça a auditoria do projeto no Google Cloud (formulário da YouTube API).
"""
import argparse
import datetime as dt
import os
from zoneinfo import ZoneInfo

ESCOPO = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube"]


def cliente():
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    cred = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                       client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"], scopes=ESCOPO)
    return build("youtube", "v3", credentials=cred, cache_discovery=False)


def proximo_horario(hora="17:30", fuso="America/Sao_Paulo", a_partir=None):
    """Próximo horário 'HH:MM' no fuso do público, devolvido em UTC (ISO 8601)."""
    tz = ZoneInfo(fuso)
    agora = a_partir or dt.datetime.now(tz)
    h, m = map(int, hora.split(":"))
    alvo = agora.replace(hour=h, minute=m, second=0, microsecond=0)
    if alvo <= agora + dt.timedelta(minutes=20):
        alvo += dt.timedelta(days=1)
    return alvo.astimezone(dt.timezone.utc).isoformat().replace("+00:00", "Z")


def enviar(video, titulo, descricao="", tags=None, capa=None, publicar_em=None, idioma="pt", privado=False, categoria="24",
           publico_agora=False):
    from googleapiclient.http import MediaFileUpload
    yt = cliente()
    status = {"privacyStatus": "public" if publico_agora and not privado else "private", "selfDeclaredMadeForKids": False,
              "containsSyntheticMedia": True}
    if publicar_em and not privado:
        status["publishAt"] = publicar_em
    corpo = {"snippet": {"title": titulo[:100], "description": descricao[:5000], "tags": (tags or [])[:30],
                         "categoryId": categoria, "defaultLanguage": idioma, "defaultAudioLanguage": idioma},
             "status": status}
    req = yt.videos().insert(part="snippet,status", body=corpo,
                             media_body=MediaFileUpload(video, chunksize=8 * 1024 * 1024, resumable=True))
    resp = None
    while resp is None:
        prog, resp = req.next_chunk()
        if prog:
            print(f"  enviando {int(prog.progress() * 100)}%")
    vid = resp["id"]
    if capa and os.path.exists(capa):
        try:
            yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(capa)).execute()
        except Exception as e:  # capa personalizada exige canal verificado por telefone
            print("  capa não enviada:", e)
    print("Enviado: https://youtu.be/" + vid, "| agendado para", publicar_em or "privado")
    return vid


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.upload")
    ap.add_argument("video")
    ap.add_argument("--titulo", required=True)
    ap.add_argument("--descricao", default="")
    ap.add_argument("--tags", default="")
    ap.add_argument("--capa")
    ap.add_argument("--hora", default="17:30", help="horário local do público")
    ap.add_argument("--fuso", default="America/Sao_Paulo")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--privado", action="store_true")
    a = ap.parse_args(argv)
    enviar(a.video, a.titulo, a.descricao, [t.strip() for t in a.tags.split(",") if t.strip()], a.capa,
           None if a.privado else proximo_horario(a.hora, a.fuso), a.idioma, a.privado)


if __name__ == "__main__":
    main()
