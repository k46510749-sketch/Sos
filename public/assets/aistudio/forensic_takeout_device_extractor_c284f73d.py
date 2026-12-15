#!/usr/bin/env python3
"""
Cross-Ecosystem Forensic Takeout & iOS Analytics Extractor
Automates Phase 1 & Phase 3 artifact discovery for:
  - Google Takeout multi-part ZIP archives (Access Log, Chrome, Home App, Nest)
  - iOS Analytics WiFiLQMMetrics (bug_type 221) & hardware model verification
"""

import csv
import glob
import json
import os
import re
import sys
import zipfile
from pathlib import Path


TARGET_IDENTIFIERS = [
    "fd1ce932",          # April 25 Nest hgsDeviceId (iOS 18.4.1)
    "18.4.1",            # Historical iOS version anomaly
    "26.5.2",            # July 11 Wi-Fi log iOS build
    "23F84",             # iOS 26.5.2 build identifier
    "iPhone17,5",        # iPhone 16e internal model identifier
    "A3212",             # iPhone 16e US hardware model
    "DXNPWV99H3",        # Primary handset serial number
    "352515986647577",   # Primary handset IMEI
    "8901240447109352736",  # T-Mobile USA eSIM ICCID
    "ubox",              # Third-party camera app (cn.ubia.ubox)
    "172.56.",           # T-Mobile USA CGNAT IPv4 range
]


def extract_takeout_zips(search_dir: Path, extract_dir: Path) -> list[Path]:
    """Finds and extracts all takeout-*.zip archives into a unified directory."""
    zip_files = sorted(search_dir.glob("takeout-*.zip"))
    if not zip_files:
        print(f"[!] No 'takeout-*.zip' files found in: {search_dir}")
        return []

    extract_dir.mkdir(parents=True, exist_ok=True)
    print(f"[+] Found {len(zip_files)} Takeout ZIP archive(s). Extracting to {extract_dir}...\n")

    for zpath in zip_files:
        print(f"    -> Extracting: {zpath.name} ({zpath.stat().st_size / 1024:.1f} KB)")
        try:
            with zipfile.ZipFile(zpath, "r") as zf:
                zf.extractall(extract_dir)
        except zipfile.BadZipFile:
            print(f"    [!] Warning: {zpath.name} is corrupted or incomplete.")

    return zip_files


def inspect_access_logs(base_dir: Path) -> None:
    """Parses Access Log Activity Devices*.csv and Activities*.csv."""
    print("\n" + "=" * 70)
    print("1. GOOGLE ACCESS LOG ACTIVITY (Devices & IP Sessions)")
    print("=" * 70)

    device_csvs = list(base_dir.rglob("*Devices*.csv"))
    activity_csvs = list(base_dir.rglob("*Activities*.csv"))

    if not device_csvs and not activity_csvs:
        print("[-] Missing: No Access Log CSVs found yet. Download remaining Dec 7 ZIP parts.")
        return

    for csv_path in device_csvs:
        print(f"\n[File] {csv_path.relative_to(base_dir)}")
        with open(csv_path, mode="r", encoding="utf-8", errors="replace") as f:
            reader = csv.DictReader(f)
            rows = list(reader)
            print(f"       Total Device Records: {len(rows)}")
            for idx, row in enumerate(rows[:25], 1):
                summary = " | ".join(f"{k}: {v}" for k, v in row.items() if v)
                print(f"       [{idx}] {summary}")

    for csv_path in activity_csvs:
        print(f"\n[File] {csv_path.relative_to(base_dir)}")
        with open(csv_path, mode="r", encoding="utf-8", errors="replace") as f:
            reader = csv.DictReader(f)
            rows = list(reader)
            print(f"       Total Activity Rows: {len(rows)}")
            for idx, row in enumerate(rows[:15], 1):
                summary = " | ".join(f"{k}: {v}" for k, v in row.items() if v)
                print(f"       [{idx}] {summary}")


def inspect_chrome_and_home(base_dir: Path) -> None:
    """Parses Chrome Device Information.json and Google Home App JSONs."""
    print("\n" + "=" * 70)
    print("2. CHROME SYNCED DEVICES & GOOGLE HOME APP ARTIFACTS")
    print("=" * 70)

    chrome_files = list(base_dir.rglob("*Device Information*.json"))
    home_files = [p for p in base_dir.rglob("*.json") if "Home App" in str(p)]

    if not chrome_files:
        print("[-] Missing: Chrome 'Device Information.json' not found in extracted files.")
    else:
        for cf in chrome_files:
            print(f"\n[File] {cf.relative_to(base_dir)}")
            try:
                data = json.loads(cf.read_text(encoding="utf-8", errors="replace"))
                print(json.dumps(data, indent=2)[:3000])
            except Exception as exc:
                print(f"    [!] Could not parse JSON: {exc}")

    if not home_files:
        print("\n[-] Missing: No 'Home App/*.json' files found in extracted files.")
    else:
        print(f"\n[+] Found {len(home_files)} Google Home App JSON file(s):")
        for hf in sorted(home_files):
            print(f"    -> {hf.relative_to(base_dir)} ({hf.stat().st_size} bytes)")
            try:
                content = hf.read_text(encoding="utf-8", errors="replace")
                print(f"       Preview: {content[:500].strip()}")
            except Exception as exc:
                print(f"       [!] Read error: {exc}")


def scan_for_forensic_indicators(base_dir: Path) -> None:
    """Scans all extracted text/JSON/CSV/IPS files for target forensic identifiers."""
    print("\n" + "=" * 70)
    print("3. CROSS-ARTIFACT FORENSIC IDENTIFIER SWEEP")
    print("=" * 70)

    allowed_exts = {".json", ".jsonl", ".csv", ".txt", ".html", ".ips", ".log", ".plist"}
    hits: dict[str, list[str]] = {ident: [] for ident in TARGET_IDENTIFIERS}

    for path in base_dir.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in allowed_exts:
            continue
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue

        rel = str(path.relative_to(base_dir))
        for ident in TARGET_IDENTIFIERS:
            if re.search(re.escape(ident), text, re.IGNORECASE):
                hits[ident].append(rel)

    for ident, matched_files in hits.items():
        if matched_files:
            print(f"[MATCH] '{ident}' found in {len(matched_files)} file(s):")
            for mf in matched_files[:10]:
                print(f"        - {mf}")
        else:
            print(f"[  -  ] '{ident}' not present in extracted files.")


def main() -> None:
    target_folder = Path(sys.argv[1]).expanduser().resolve() if len(sys.argv) > 1 else Path.home() / "Downloads"
    output_folder = target_folder / "Forensic_Takeout_Extracted"

    print("=" * 70)
    print("CROSS-ECOSYSTEM FORENSIC EXTRACTOR")
    print(f"Scanning Directory: {target_folder}")
    print("=" * 70)

    if not target_folder.exists():
        print(f"[!] Directory does not exist: {target_folder}")
        sys.exit(1)

    extract_takeout_zips(target_folder, output_folder)
    scan_root = output_folder if output_folder.exists() else target_folder

    inspect_access_logs(scan_root)
    inspect_chrome_and_home(scan_root)
    scan_for_forensic_indicators(scan_root)

    print("\n[+] Forensic sweep complete.")


if __name__ == "__main__":
    main()