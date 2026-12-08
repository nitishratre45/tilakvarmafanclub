#!/usr/bin/env python3
"""Merge the verified Rising Stars List A fixtures into the recent-match listing."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "bcci-fixtures-test" / "recent-match" / "recent-match-list.json"
SUPPLEMENTAL = ROOT / "data" / "rising-asia-cup-2026.json"
FIELDS = (
    "matchId",
    "date",
    "format",
    "teams",
    "result",
    "outcome",
    "scores",
    "event",
    "venue",
    "scorecardUrl",
)


def main():
    light = json.loads(ARCHIVE.read_text(encoding="utf-8"))
    supplemental = json.loads(SUPPLEMENTAL.read_text(encoding="utf-8"))
    matches = supplemental.get("matches") or []
    if len(matches) != 15:
        raise ValueError(f"Expected all 15 Rising Stars matches, found {len(matches)}")
    list_a = [{key: row.get(key) for key in FIELDS} for row in matches]
    if len({row.get("matchId") for row in list_a}) != len(list_a):
        raise ValueError("Rising Stars List A match IDs must be unique")
    if any(
        not str(row.get("scorecardUrl") or "").startswith("https://") for row in list_a
    ):
        raise ValueError("Every Rising Stars match must have a verified scorecard URL")
    international = [
        row for row in light.get("matches", []) if row.get("format") != "List A"
    ]
    light["matches"] = sorted(
        international + list_a,
        key=lambda row: (row.get("date", ""), row.get("matchId", "")),
        reverse=True,
    )
    light.setdefault("teamsByFormat", {})["List A"] = sorted(
        {team for row in list_a for team in row.get("teams", [])}
    )
    light["supplementalMatchCount"] = len(list_a)
    light["supplementalUpdatedAt"] = supplemental.get("updatedAt")
    light["supplementalSource"] = supplemental.get("source")
    light["listedMatchCount"] = len(light["matches"])
    ARCHIVE.write_text(
        json.dumps(light, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(
        f"Merged {len(list_a)} Rising Stars List A matches into {light['listedMatchCount']} recent matches."
    )


if __name__ == "__main__":
    main()
