"""Testes rápidos do motor Python (rodam no CI a cada push). Não precisam de rede nem de GPU."""
import importlib
import os
import pkgutil
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import umbra_motor  # noqa: E402
from umbra_motor import cenarios, cerebro, narracao, voz  # noqa: E402

PESADOS = {"render", "html_render", "thumb", "kit", "fabrica", "canal", "ebook", "__main__"}  # precisam de cairo/ffmpeg


def test_modulos_importam():
    for m in pkgutil.iter_modules(umbra_motor.__path__):
        if m.name in PESADOS:
            continue
        importlib.import_module(f"umbra_motor.{m.name}")


def test_normaliza_palavras():
    assert narracao._norm("Ação!") == "acao"
    assert narracao._norm("  ") == ""


def test_cortes_por_pausas_seguem_a_ordem():
    sil = [(1.0, 1.4), (2.0, 2.1), (3.0, 3.6), (5.0, 5.5)]
    c = narracao._escolher_cortes(sil, [1.2, 3.3])
    assert c == [(1.0, 1.4), (3.0, 3.6)]


def test_sem_pausas_suficientes_devolve_none():
    assert narracao._escolher_cortes([(1.0, 1.2)], [1.0, 2.0, 3.0]) is None


def test_whisper_ausente_nao_quebra(tmp_path):
    # sem faster-whisper instalado (ou sem áudio), o alinhamento cai para as pausas
    assert narracao._cortes_whisper(str(tmp_path / "nao_existe.wav"), ["a b", "c d"]) == []


def test_escolha_de_voz_respeita_provedor(monkeypatch):
    monkeypatch.setenv("UMBRA_VOZ_PROVEDOR", "piper")
    assert voz.kokoro_disponivel() is False
    m = voz.achar_modelo()
    assert m is None or not str(m).startswith("kokoro:")


def test_todos_cenarios_detectados_tem_renderizador():
    import cairo

    assert cerebro.CENARIOS_VALIDOS <= cenarios.CATALOGO.keys()
    exemplos = {
        "fundo_mar": "Os peixes nadam no fundo do mar.",
        "montanha": "A equipe começa a escalada da montanha.",
        "caverna": "Entramos numa caverna escura.",
        "ceu": "O avião sobe acima das nuvens no céu.",
        "escola": "O professor começa a aula na escola.",
    }
    for nome, frase in exemplos.items():
        assert cerebro.detectar_cenario(frase) == nome
        desenhar = cenarios.CATALOGO[nome]
        for width, height in ((320, 240), (180, 320)):
            surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, width, height)
            chao = desenhar(cairo.Context(surface), width, height, 1.25, None)
            assert 0 < chao <= height
