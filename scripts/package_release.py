#!/usr/bin/env python3
"""Build the plugin release and the bundled tray icon pack.

Only Python's standard library is required. Run from anywhere:

    python scripts/package_release.py
"""

from __future__ import annotations

import base64
import hashlib
import json
import re
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
ICONS = ROOT / "assets" / "tray-icons"
PREVIEW = ROOT / "assets" / "tray-icons-preview.png"
ICON_PREFIX = "obsidian-tray-icons"
ICON_SIZES = (16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 80, 96, 128, 256, 512)
MASTER_SHA256 = "eb979906d8258fc9ea69548a8f743f2480e99790354e0de39aa18720675b39d8"
PLUGIN_FILES = (
    "main.js",
    "manifest.json",
    "README.zh-CN.md",
    "README.md",
    "LICENSE",
    "obsidian.png",
    "tray.png",
)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_zip(destination: Path, entries: list[tuple[Path, str]]) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(destination, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for source, arcname in entries:
            assert source.is_file(), f"missing release input: {source}"
            archive.write(source, arcname)
    with zipfile.ZipFile(destination) as archive:
        assert archive.testzip() is None, f"CRC check failed: {destination}"
        assert archive.namelist() == [arcname for _, arcname in entries]


def icon_name(size: int) -> str:
    return f"obsidian-tray-{size}x{size}.png"


def verify_sources() -> str:
    png_signature = b"\x89PNG\r\n\x1a\n"
    for size in ICON_SIZES:
        path = ICONS / icon_name(size)
        header = path.read_bytes()[:26]
        assert header[:8] == png_signature, f"not a PNG: {path}"
        width = int.from_bytes(header[16:20], "big")
        height = int.from_bytes(header[20:24], "big")
        assert (width, height) == (size, size), f"unexpected dimensions in {path.name}"

    master = ICONS / icon_name(512)
    assert sha256(master) == MASTER_SHA256, "official 512px master was modified"

    main_js = (ROOT / "main.js").read_text(encoding="utf-8")
    match = re.search(
        r"OBSIDIAN_BASE64_ICON = `data:image/png;base64,([A-Za-z0-9+/=]+)`", main_js
    )
    assert match, "embedded default icon not found in main.js"
    embedded = base64.b64decode(match.group(1), validate=True)
    assert embedded == (ICONS / icon_name(64)).read_bytes(), (
        "main.js default icon must be the bundled 64x64 icon"
    )

    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    assert manifest["id"] == "tray"
    return manifest["version"]


def main() -> None:
    version = verify_sources()

    icon_entries = [
        (ICONS / "README.md", f"{ICON_PREFIX}/README.md"),
        (PREVIEW, f"{ICON_PREFIX}/preview.png"),
    ]
    icon_entries += [
        (ICONS / icon_name(size), f"{ICON_PREFIX}/{icon_name(size)}") for size in ICON_SIZES
    ]

    plugin_entries = [(ROOT / name, f"tray/{name}") for name in PLUGIN_FILES]
    plugin_entries += [
        (ICONS / "README.md", "tray/tray-icons/README.md"),
        (PREVIEW, "tray/tray-icons/preview.png"),
    ]
    plugin_entries += [
        (ICONS / icon_name(size), f"tray/tray-icons/{icon_name(size)}") for size in ICON_SIZES
    ]

    plugin_zip = DIST / f"obsidian-tray-zh-v{version}.zip"
    icons_zip = DIST / "obsidian-tray-icons.zip"
    write_zip(plugin_zip, plugin_entries)
    write_zip(icons_zip, icon_entries)

    archives = (plugin_zip, icons_zip)
    sums = "".join(f"{sha256(path)}  {path.name}\n" for path in archives)
    (DIST / "SHA256SUMS.txt").write_text(sums, encoding="utf-8", newline="\n")

    print(f"Release version: {version} (unchanged)")
    for path in archives:
        with zipfile.ZipFile(path) as archive:
            print(f"{path.relative_to(ROOT)}: {len(archive.namelist())} files, {path.stat().st_size} bytes")
        print(f"  sha256 {sha256(path)}")
    print("Embedded default: 64x64 transparent PNG; icon pack bundled in both archives.")


if __name__ == "__main__":
    main()
