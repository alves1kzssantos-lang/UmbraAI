"""UMBRA Motor: transforma um roteiro em vídeo animado com bonecos palito 2D, sem API."""
__version__ = "0.1.0"

import os as _os

_env = _os.path.join(_os.path.dirname(__file__), "..", ".env")
if _os.path.exists(_env):
    for _l in open(_env, encoding="utf-8"):
        _l = _l.strip()
        if _l and not _l.startswith("#") and "=" in _l:
            _k, _v = _l.split("=", 1)
            if _v.strip():
                _os.environ.setdefault(_k.strip(), _v.strip())
