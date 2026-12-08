"""Renderiza as cenas quadro a quadro com Cairo e entrega o MP4 via FFmpeg."""
import math
import os
import re
import subprocess
import tempfile

import cairo

from . import boneco, cenarios, efeitos as fx, objetos, personagem, voz as vozmod
import random

TEMAS = {
    "papel": dict(papel=(0.965, 0.955, 0.93), papel2=(1, 1, 1), tinta=(0.08, 0.08, 0.09),
                  destaque=(1.0, 0.79, 0.16), suave=(0.86, 0.84, 0.8), fonte="Inter", linha=7),
    "umbra": dict(papel=(0, 0, 0), papel2=(0.11, 0.11, 0.13), tinta=(0.96, 0.96, 0.97),
                  destaque=(0.49, 0.42, 0.94), suave=(0.16, 0.16, 0.18), fonte="Inter", linha=7),
    "lousa": dict(papel=(0.11, 0.2, 0.17), papel2=(0.16, 0.27, 0.23), tinta=(0.95, 0.96, 0.92),
                  destaque=(1.0, 0.62, 0.3), suave=(0.2, 0.3, 0.26), fonte="Inter", linha=7),
}
FORMATOS = {"longo": (1920, 1080), "shorts": (1080, 1920)}


def _texto(ctx, s, x, y, tam, cor, peso=1, centro=True):
    ctx.select_font_face("Inter", 0, peso)
    ctx.set_font_size(tam)
    e = ctx.text_extents(s)
    if centro:
        x -= e.x_advance / 2
    ctx.set_source_rgb(*cor)
    ctx.move_to(x, y)
    ctx.show_text(s)
    return e


def _caber(ctx, s, tam, largura):
    ctx.select_font_face("Inter", 0, 1)
    while tam > 28:
        ctx.set_font_size(tam)
        if ctx.text_extents(s).x_advance <= largura:
            break
        tam -= 4
    return tam


def _tempos_palavras(texto, dur):
    palavras = texto.split()
    pesos = [len(p) + 2 for p in palavras]
    tot = sum(pesos)
    t, out = 0.12, []
    util = max(0.5, dur - 0.35)
    for p, w in zip(palavras, pesos):
        d = util * w / tot
        out.append((p, t, t + d))
        t += d
    return out


def _legenda(ctx, tema, cena, tempo, W, H, shorts):
    tp = cena["_palavras"]
    atual = max(0, sum(1 for _, a, _ in tp if a <= tempo) - 1)
    por_linha = 4 if shorts else 7
    ini = (atual // por_linha) * por_linha
    janela = tp[ini:ini + por_linha]
    tam = 62 if shorts else 50
    ctx.select_font_face("Inter", 0, 1)
    ctx.set_font_size(tam)
    esp = ctx.text_extents(" ").x_advance
    larg = sum(ctx.text_extents(p).x_advance for p, _, _ in janela) + esp * (len(janela) - 1)
    lim = W * 0.9
    if larg > lim:
        tam = tam * lim / larg
        ctx.set_font_size(tam)
        esp = ctx.text_extents(" ").x_advance
        larg = lim
    x = (W - larg) / 2
    y = H * (0.75 if shorts else 0.915)
    if cena.get("_cenario"):
        y = H * (0.84 if shorts else 0.9)
    for j, (p, a, b) in enumerate(janela):
        w = ctx.text_extents(p).x_advance
        if ini + j == atual and not cena.get("_cenario"):
            k = fx.overshoot(min(1, (tempo - a) / 0.18))
            ctx.save()
            ctx.translate(x + w / 2, y - tam * 0.35)
            ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k)
            ctx.rectangle(-w / 2 - 12, -tam * 0.62, w + 24, tam * 1.18)
            ctx.set_source_rgb(*tema["destaque"])
            ctx.fill()
            ctx.restore()
            cor = (0.05, 0.05, 0.06) if sum(tema["destaque"]) > 1.6 else (1, 1, 1)
        else:
            cor = tema["tinta"] if ini + j < atual else tuple(c * 0.55 + p2 * 0.45 for c, p2 in zip(tema["tinta"], tema["papel"]))
        if cena.get("_cenario"):
            cor = (1, 0.84, 0.15) if ini + j == atual else (1, 1, 1)
            ctx.move_to(x, y)
            ctx.text_path(p)
            ctx.set_source_rgb(0.03, 0.03, 0.04)
            ctx.set_line_width(tam * 0.16)
            ctx.set_line_join(1)
            ctx.stroke_preserve()
            ctx.set_source_rgb(*cor)
            ctx.fill()
        else:
            ctx.set_source_rgb(*cor)
            ctx.move_to(x, y)
            ctx.show_text(p)
        x += w + esp


def _boneco(ctx, tema, x, chao, s, pose_nome, tempo, emocao, olhar, falando, espelho=False, traje=None):
    pose = boneco.pose_animada(pose_nome, tempo)
    pernas = (personagem.COXA + personagem.CANELA) if traje else (boneco.COXA + boneco.CANELA)
    y = chao - pernas * s * 0.97 + boneco.pulo(pose_nome, tempo) * s
    if emocao is None:
        emocao = boneco.EMOCAO_POR_POSE.get(pose_nome, "neutro")
    fala = abs(math.sin(tempo * 13)) * abs(math.sin(tempo * 3.1)) if falando else 0
    ctx.save()
    # sombra no chão
    ctx.set_source_rgba(*((0, 0, 0) if traje else tema["tinta"]), 0.18 if traje else 0.12)
    ctx.save()
    ctx.translate(x, chao + 6 * s)
    ctx.scale(1, 0.18)
    ctx.arc(0, 0, 70 * s, 0, 2 * math.pi)
    ctx.restore()
    ctx.fill()
    if espelho:
        ctx.translate(x, 0)
        ctx.scale(-1, 1)
        ctx.translate(-x, 0)
    if traje:
        personagem.desenhar(ctx, x, y, s, pose, traje, emocao, -olhar if espelho else olhar, fala)
    else:
        boneco.desenhar(ctx, x, y, s, pose, tema["tinta"], emocao, -olhar if espelho else olhar,
                        fala, espessura=9, cor_pele=tema["papel"])
    ctx.restore()


def _objeto(ctx, tema, cena, tempo, ox, oy, esc):
    nome = cena.get("objeto")
    if not nome or nome not in objetos.CATALOGO:
        return
    t = fx.clamp((tempo - 0.25) / 0.9)
    alpha, dx, dy, k = fx.entrada(cena.get("efeito", "pop in"), t)
    ctx.save()
    ctx.translate(ox + dx, oy + dy)
    ctx.scale(esc * k, esc * k)
    ctx.set_line_width(tema["linha"])
    ctx.set_line_join(1)
    ctx.set_line_cap(1)
    ctx.push_group()
    objetos.CATALOGO[nome](ctx, tema, t, tempo)
    ctx.pop_group_to_source()
    ctx.paint_with_alpha(alpha)
    ctx.restore()


def _rotulo(ctx, tema, texto, x, y, tempo, tam=56):
    if not texto:
        return
    t = fx.clamp((tempo - 0.55) / 0.5)
    if t <= 0:
        return
    texto = texto.upper()
    if tema.get("_vidro"):
        ctx.select_font_face("Inter", 0, 1)
        ctx.set_font_size(tam * 0.8)
        w = ctx.text_extents(texto).x_advance
        k = fx.overshoot(t)
        ctx.save()
        ctx.translate(x, y - tam * 0.3)
        ctx.scale(k, k)
        cenarios._rrect(ctx, -w / 2 - 26, -tam * 0.62 + 4, w + 52, tam * 1.15 + 4, tam * 0.6)
        ctx.set_source_rgba(0, 0, 0, 0.25)
        ctx.fill()
        cenarios._rrect(ctx, -w / 2 - 26, -tam * 0.62, w + 52, tam * 1.15, tam * 0.6)
        ctx.set_source_rgb(1, 1, 1)
        ctx.fill()
        ctx.set_source_rgb(0.06, 0.06, 0.08)
        ctx.move_to(-w / 2, tam * 0.27)
        ctx.show_text(texto)
        ctx.restore()
        return
    ctx.select_font_face("Inter", 0, 1)
    ctx.set_font_size(tam)
    w = ctx.text_extents(texto).x_advance
    # highlight: o grifo cresce da esquerda para a direita
    ctx.set_source_rgb(*tema["destaque"])
    ctx.rectangle(x - w / 2 - 14, y - tam * 0.82, (w + 28) * fx.ease_out(t), tam * 1.1)
    ctx.fill()
    _texto(ctx, texto, x, y, tam, (0.05, 0.05, 0.06) if sum(tema["destaque"]) > 1.6 else (1, 1, 1))


VAZIAS = set("para pela pelo como mais quando onde entao depois antes muito tudo isso esse essa este esta dele dela eles elas porque".split())


def _titulo_curto(texto, limite=22):
    out = ""
    for w in re.findall(r"\w+", texto):
        if len(w) <= 3 or w.lower() in VAZIAS:
            continue
        if len(out) + len(w) + 1 > limite:
            break
        out = (out + " " + w).strip()
    return out


def desenhar_cena(ctx, tema, cena, tempo, W, H, shorts):
    s = 1.25 if shorts else 1.0
    chao = H * (0.6 if shorts else 0.76)
    lado = cena.get("lado", 1)
    fal = True
    if cena.get("_cenario") in cenarios.CATALOGO:
        rnd = random.Random(cena.get("_indice", 0))
        chao = cenarios.CATALOGO[cena["_cenario"]](ctx, W, H, tempo + cena.get("_inicio", 0), rnd)
        if shorts:
            chao = min(chao, H * 0.76)
        s *= 1.45 if shorts else 1.2
        if cena.get("noite"):
            ctx.set_source_rgba(0.02, 0.04, 0.16, 0.58)
            ctx.paint()
            for i in range(50):
                ctx.arc(rnd.random() * W, rnd.random() * H * 0.4, 1.8, 0, 2 * math.pi)
                ctx.set_source_rgba(1, 1, 1, 0.5 + 0.5 * abs(math.sin(tempo * 2 + i)))
                ctx.fill()
    else:
        ctx.set_source_rgb(*tema["suave"])
        ctx.set_line_width(4)
        ctx.move_to(W * 0.06, chao + 4)
        ctx.line_to(W * 0.94, chao + 4)
        ctx.stroke()
    entrada = fx.ease_out(tempo / 0.35)
    lay = cena["layout"]
    if shorts:
        bx, ox, oy = W * 0.5, W * 0.5, H * (0.23 if cena.get("_cenario") else 0.3)
    else:
        bx = W * (0.3 if lado == 1 else 0.7)
        ox, oy = W * (0.68 if lado == 1 else 0.32), H * 0.42
    if lay == "conversa":
        a = W * (0.3 if not shorts else 0.25)
        b = W - a
        vez = int(tempo / 1.6) % 2
        _boneco(ctx, tema, a - (1 - entrada) * 200, chao, s * (0.85 if shorts else 1), "falando" if vez == 0 else "em_pe", tempo, cena.get("emocao"), 1, vez == 0, traje=cena.get("_traje"))
        _boneco(ctx, tema, b + (1 - entrada) * 200, chao, s * (0.85 if shorts else 1), "falando" if vez == 1 else "bracos_cruzados", tempo + 1.3, None, 1, vez == 1, espelho=True, traje=cena.get("_traje2"))
        bx2 = a if vez == 0 else b
        k = fx.overshoot(fx.clamp((tempo % 1.6) / 0.3))
        ctx.save()
        ctx.translate(bx2 + (90 if vez == 0 else -90) * s, chao - 520 * s)
        ctx.scale(k, k)
        ctx.arc(0, 0, 62 * s, 0, 2 * math.pi)
        ctx.set_source_rgb(*tema["papel2"])
        ctx.fill_preserve()
        ctx.set_source_rgb(*tema["tinta"])
        ctx.set_line_width(5)
        ctx.stroke()
        for i in range(3):
            ctx.arc((-24 + i * 24) * s, 0, 7 * s, 0, 2 * math.pi)
            ctx.fill()
        ctx.restore()
        return
    if lay == "travessia":
        prog = fx.clamp(tempo / max(1, cena["duracao"]))
        x = W * (0.12 + 0.76 * prog) if lado == 1 else W * (0.88 - 0.76 * prog)
        for i in range(6):
            px = (W * 0.1 + i * W * 0.17 - tempo * (60 if cena["pose"] == "andando" else 160) * lado) % (W * 1.02)
            ctx.set_source_rgb(*tema["suave"])
            ctx.rectangle(px, chao + 20, 40, 6)
            ctx.fill()
        _boneco(ctx, tema, x, chao, s, cena["pose"], tempo, cena.get("emocao"), 1, False, espelho=lado == -1, traje=cena.get("_traje"))
        _rotulo(ctx, tema, cena.get("destaque"), W / 2, H * (0.2 if not shorts else 0.25), tempo)
        return
    pose = cena["pose"]
    if lay == "numero":
        pose = "apontando" if pose in ("falando", "em_pe") else pose
    _boneco(ctx, tema, bx - (1 - entrada) * 260 * lado, chao, s, pose, tempo, cena.get("emocao"), 1, fal, espelho=lado == -1 and not shorts, traje=cena.get("_traje"))
    if lay == "numero":
        n = cena["numero"]
        t = fx.clamp((tempo - 0.2) / 1.3)
        valor = fx.formatar_numero(fx.count_up(n["valor"], t), n["modelo"])
        txt = " ".join(x for x in (n["prefixo"], valor, n["sufixo"]) if x)
        cx, cy = (ox, oy + 40) if not shorts else (W / 2, H * 0.27)
        tam = _caber(ctx, txt, 190 if not shorts else 170, W * (0.5 if not shorts else 0.86))
        pz = fx.punch_zoom(tempo - 1.5)
        ctx.save()
        ctx.translate(cx, cy)
        ctx.scale(pz, pz)
        _texto(ctx, txt, 0, 0, tam, tema["tinta"])
        ctx.restore()
        bw = W * (0.34 if not shorts else 0.6) * fx.bar_grow(fx.clamp((tempo - 0.4) / 0.8))
        ctx.set_source_rgb(*tema["destaque"])
        ctx.rectangle(cx - W * (0.17 if not shorts else 0.3), cy + 40, bw, 16)
        ctx.fill()
        return
    if lay == "titulo":
        frase = cena.get("destaque") or _titulo_curto(cena["texto"])
        if frase:
            frase = frase.upper()
            alvo = W * (0.52 if not shorts else 0.86)
            tam = _caber(ctx, frase, 120 if not shorts else 110, alvo)
            vis = fx.typewriter(frase, (tempo - 0.25) / 0.7)
            cx, cy = (ox, oy + 30) if not shorts else (W / 2, H * 0.27)
            _texto(ctx, vis, cx, cy, tam, tema["tinta"])
            ctx.set_source_rgb(*tema["destaque"])
            ctx.rectangle(cx - alvo * 0.25, cy + 34, alvo * 0.5 * fx.bar_grow((tempo - 0.6) / 0.6), 12)
            ctx.fill()
        return
    _objeto(ctx, tema, cena, tempo, ox, oy, (1.0 if cena.get("_cenario") else 1.25) if shorts else 1.05)
    _rotulo(ctx, dict(tema, _vidro=True) if cena.get("_cenario") else tema, cena.get("destaque"), ox, oy - (230 if not shorts else 215), tempo)


def quadro(surface, tema, cena, tempo, W, H, shorts, marca=True, legenda=True):
    ctx = cairo.Context(surface)
    ctx.set_source_rgb(*tema["papel"])
    ctx.paint()
    # câmera: zoom lento e punch zoom no gancho
    z = 1 + 0.045 * fx.ease_in_out(tempo / max(1, cena["duracao"]))
    if cena.get("gancho") or cena.get("efeito") == "punch zoom":
        z *= fx.punch_zoom(tempo - 0.05, forca=0.08)
    ctx.save()
    ctx.translate(W / 2, H * 0.45)
    ctx.scale(z, z)
    ctx.translate(-W / 2, -H * 0.45)
    desenhar_cena(ctx, tema, cena, tempo, W, H, shorts)
    ctx.restore()
    if cena.get("_dia") is not None or cena.get("_barras"):
        cenarios.hud(ctx, W, H, cena.get("_dia"), cena.get("_total_dias", 100), cena.get("_barras"), 1.9 if shorts else 1.0, tempo + (1 if cena.get("_indice", 0) else 0))
    if legenda:
        _legenda(ctx, tema, cena, tempo, W, H, shorts)
    if marca:
        ctx.select_font_face("Inter", 0, 1)
        ctx.set_font_size(26)
        ctx.set_source_rgba(*tema["tinta"], 0.35)
        ctx.move_to(W - 150, 56)
        ctx.show_text("umbra")
    # transição: cortina (wipe) curta no começo da cena
    if tempo < 0.22 and cena.get("_indice", 0) > 0:
        k = fx.ease_in_out(tempo / 0.22)
        ctx.set_source_rgb(*tema["destaque"])
        ctx.rectangle(W * k, 0, W * (1 - k), H)
        ctx.fill()


def aplicar_estilo(cenas, estilo="palito", cenario=None, elenco=("heroi", "amigo"), dia=None, total_dias=100, barras=None):
    """Prepara as cenas para o estilo cartoon, cenários e HUD de série."""
    t0 = 0.0
    for c in cenas:
        if estilo == "cartoon":
            c["_traje"] = personagem.ELENCO.get(elenco[0], personagem.ELENCO["heroi"])
            c["_traje2"] = personagem.ELENCO.get(elenco[1] if len(elenco) > 1 else "amigo", personagem.ELENCO["amigo"])
            c["_cenario"] = cenario or c.get("cenario") or "praia"
        elif cenario:
            c["_cenario"] = cenario
        if dia is not None:
            c["_dia"], c["_total_dias"] = dia, total_dias
        if barras:
            c["_barras"] = barras
        c["_inicio"] = t0
        t0 += c["duracao"]
    return cenas


def renderizar(cenas, saida, formato="longo", tema="papel", fps=30, modelo_voz=None, musica=None, marca=True, aviso=print,
               efeitos=True, trilha_fundo="sombrio", audio_importado=None):
    W, H = FORMATOS[formato]
    shorts = formato == "shorts"
    tm = TEMAS[tema]
    tmp = tempfile.mkdtemp(prefix="umbra_")
    audios = []
    voz_unica = None
    if audio_importado:
        from . import narracao
        aviso("Usando a sua narração: cortando as falas e sincronizando as cenas…")
        voz_unica, durs = narracao.preparar(audio_importado, [c["texto"] for c in cenas], tmp)
        for c, d in zip(cenas, durs):
            c["duracao"] = d
        modelo_voz = None
    elif vozmod.eleven_ativo():
        aviso("Gerando narração com ElevenLabs (uma tomada contínua)…")
        try:
            voz_unica, durs = vozmod.narrar_cenas([c["texto"] for c in cenas], tmp)
            for c, d in zip(cenas, durs):
                c["duracao"] = d
            modelo_voz = None
        except Exception as e:
            aviso(f"ElevenLabs falhou ({e}); usando a voz offline.")
    if modelo_voz:
        aviso("Gerando narração offline…")
        for i, c in enumerate(cenas):
            w = os.path.join(tmp, f"c{i:03d}.wav")
            d = vozmod.narrar(c["texto"], w, modelo_voz)
            c["duracao"] = d + 0.35
            audios.append((w, c["duracao"]))
    for i, c in enumerate(cenas):
        c["_indice"] = i
        c["_palavras"] = _tempos_palavras(c["texto"], c["duracao"])
    total = sum(c["duracao"] for c in cenas)
    aviso(f"{len(cenas)} cenas, {total:.1f}s, {W}x{H} @ {fps}fps")

    video_mudo = os.path.join(tmp, "video.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra",
                           "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", "-c:v", "libx264",
                           "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", video_mudo],
                          stdin=subprocess.PIPE)
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    for i, c in enumerate(cenas):
        n = int(round(c["duracao"] * fps))
        for f in range(n):
            quadro(surf, tm, c, f / fps, W, H, shorts, marca)
            surf.flush()
            ff.stdin.write(surf.get_data())
        aviso(f"  cena {i + 1}/{len(cenas)} pronta")
    ff.stdin.close()
    ff.wait()

    trilhas = []
    if audios:
        lista = os.path.join(tmp, "voz.txt")
        with open(lista, "w") as fh:
            for w, d in audios:
                fh.write(f"file '{w}'\nduration {d:.3f}\n")
        voz_wav = os.path.join(tmp, "voz.wav")
        # cada cena: fala + silêncio até completar a duração
        partes = []
        for j, (w, d) in enumerate(audios):
            p = os.path.join(tmp, f"p{j:03d}.wav")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-af", f"apad=whole_dur={d:.3f}",
                            "-ar", "22050", "-ac", "1", p], check=True)
            partes.append(p)
        with open(lista, "w") as fh:
            fh.writelines(f"file '{p}'\n" for p in partes)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lista, voz_wav], check=True)
        trilhas.append(voz_wav)
    return _juntar_audio(video_mudo, saida, voz_unica or (trilhas[0] if trilhas else None), cenas, total, musica, efeitos, trilha_fundo)


def _juntar_audio(video_mudo, saida, voz_wav, cenas_ou_linhas, total, musica=None, efeitos=True, trilha_fundo="sombrio", html=False):
    """Mistura narração, efeitos sonoros e trilha (ou música enviada) e grava o MP4 final."""
    from . import sfx
    entradas, filtros, n = [], [], 1
    if voz_wav:
        entradas += ["-i", voz_wav]
        filtros.append(f"[{n}:a]aformat=channel_layouts=stereo,aresample=44100,volume=1.0[v{n}]")
        n += 1
    if efeitos:
        ev, _ = (sfx.eventos_de_linhas if html else sfx.eventos_de_cenas)(cenas_ou_linhas)
        fx_wav = os.path.join(os.path.dirname(video_mudo), "efeitos.wav")
        sfx.mixar(ev, total, fx_wav, None if (musica and os.path.exists(musica)) else trilha_fundo)
        entradas += ["-i", fx_wav]
        filtros.append(f"[{n}:a]volume={0.55 if voz_wav else 0.9}[v{n}]")
        n += 1
    if musica and os.path.exists(musica):
        entradas += ["-stream_loop", "-1", "-i", musica]
        filtros.append(f"[{n}:a]aformat=channel_layouts=stereo,aresample=44100,volume={0.12 if voz_wav else 0.3}[v{n}]")
        n += 1
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", video_mudo] + entradas
    if n == 1:
        cmd += ["-c", "copy", saida]
    else:
        rot = "".join(f"[v{k}]" for k in range(1, n))
        fc = ";".join(filtros) + f";{rot}amix=inputs={n - 1}:duration=longest:normalize=0[a]"
        cmd += ["-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-t", f"{total:.3f}", saida]
    subprocess.run(cmd, check=True)
    return saida

