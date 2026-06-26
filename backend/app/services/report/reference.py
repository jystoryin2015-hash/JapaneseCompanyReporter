import json
from functools import lru_cache
from pathlib import Path
from typing import Any

DATA_PATH = Path(__file__).resolve().parents[2] / "data" / "companies.json"


@lru_cache
def _load_reference_reports() -> dict[str, dict[str, Any]]:
    if not DATA_PATH.exists():
        return {}
    with DATA_PATH.open(encoding="utf-8") as file:
        return json.load(file)


def get_reference_report(slug: str) -> dict[str, Any] | None:
    return _load_reference_reports().get(slug)


def list_reference_slugs() -> list[str]:
    return list(_load_reference_reports().keys())
