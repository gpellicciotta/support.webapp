"""Verify the devops script hands its own interpreter to the integration tests it runs."""

import importlib.util
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("devops_python", REPO_ROOT / "scripts/devops.py")
DEVOPS = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(DEVOPS)


def test_export_python_sets_the_running_interpreter():
    environ = {}
    DEVOPS.export_python(environ)
    assert environ == {"SUPPORT_WEBAPP_PYTHON": sys.executable}


def test_export_python_keeps_an_explicit_interpreter():
    environ = {"SUPPORT_WEBAPP_PYTHON": "/opt/python/bin/python"}
    DEVOPS.export_python(environ)
    assert environ == {"SUPPORT_WEBAPP_PYTHON": "/opt/python/bin/python"}
