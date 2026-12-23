"""Ejecutar desde la raíz con python3 scripts/build.py en una carpeta _site nueva."""
from pathlib import Path
from shutil import copy2
from subprocess import check_output
import xml.etree.ElementTree as ET

SITE = Path("_site")
BASE = "https://anas-bb.github.io/"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
SHARED = ["portfolio.css", "demos.css", "demos.js", "paisaje.svg", "Banners/linkedin-ola.png"]
PAGES = {
    "": ["index.html", "CVs/CV_Anas_Baazzy_ES.pdf"],
    "en/": ["en/index.html", "CVs/CV_Anas_Baazzy_EN.pdf"],
}


def lastmod(files):
    # %cs devuelve la fecha del commit en formato AAAA-MM-DD.
    date = check_output(
        ["git", "log", "-1", "--format=%cs", "--", *files], text=True
    ).strip()
    if not date:
        raise ValueError(f"No hay historial para {files}")
    return date


def build():
    # Solo se publican recursos web versionados y los dos CV profesionales.
    SITE.mkdir()
    tracked = check_output(["git", "ls-files", "-z"]).decode().split("\0")
    cvs = {files[1] for files in PAGES.values()}
    for name in filter(None, tracked):
        path = Path(name)
        if path.parts[0] in {".github", "scripts", "_site"} or path.is_symlink():
            continue
        if name not in cvs and name != "robots.txt" and path.suffix not in {
            ".html", ".js", ".css", ".svg", ".png", ".ico", ".jpg", ".webp", ".woff2"
        }:
            continue
        target = SITE / path
        target.parent.mkdir(parents=True, exist_ok=True)
        copy2(path, target)

    root = ET.Element("urlset", xmlns=NS)
    for route, files in PAGES.items():
        dependencies = files + SHARED
        for name in dependencies:
            if not (SITE / name).is_file():
                raise FileNotFoundError(name)
        date = lastmod(dependencies)
        print(BASE + route, date)
        url = ET.SubElement(root, "url")
        ET.SubElement(url, "loc").text = BASE + route
        ET.SubElement(url, "lastmod").text = date

    ET.indent(root)
    ET.ElementTree(root).write(SITE / "sitemap.xml", encoding="UTF-8", xml_declaration=True)


if __name__ == "__main__":
    build()
