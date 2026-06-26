import re


ALIASES: dict[str, str] = {
    "sony": "sony",
    "mercari": "mercari",
    "rakuten": "rakuten",
    "line yahoo": "line-yahoo",
    "line-yahoo": "line-yahoo",
    "ly": "line-yahoo",
    "ly corporation": "line-yahoo",
}


def slugify_company(name: str) -> str:
    normalized = name.strip().lower()
    if normalized in ALIASES:
        return ALIASES[normalized]
    return re.sub(r"\s+", "-", normalized)
