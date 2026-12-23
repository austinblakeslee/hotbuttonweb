"""Rebuilds episodes.json from the Hot Button podcast feed.
Run:  python3 scripts/update_episodes.py
No packages needed (standard library only)."""
import json, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

FEED = "https://feed.podbean.com/hotbutton/feed.xml"
ITUNES_IMAGE = "{http://www.itunes.com/dtds/podcast-1.0.dtd}image"

req = urllib.request.Request(FEED, headers={"User-Agent": "hot-button-site/1.0"})
with urllib.request.urlopen(req, timeout=60) as r:
    root = ET.fromstring(r.read())

episodes = []
for item in root.iter("item"):
    title = (item.findtext("title") or "").strip()
    link = (item.findtext("link") or "").strip()
    pub = item.findtext("pubDate")
    if not title or not link or not pub:
        continue
    d = parsedate_to_datetime(pub)
    img_tag = item.find(ITUNES_IMAGE)
    image = img_tag.get("href") if img_tag is not None else ""
    enc = item.find("enclosure")
    audio = enc.get("url") if enc is not None else ""
    desc = (item.findtext("{http://purl.org/rss/1.0/modules/content/}encoded")
            or item.findtext("description") or "").strip()
    episodes.append({
        "image": image,
        "audio": audio,
        "date": f"{d.strftime('%b')} {d.day}, {d.year}",
        "title": title,
        "link": link,
        "description": desc,
        "_ts": d.timestamp(),
    })

episodes.sort(key=lambda e: e["_ts"], reverse=True)
for e in episodes:
    del e["_ts"]

with open("episodes.json", "w", encoding="utf-8") as f:
    json.dump(episodes, f, ensure_ascii=False, indent=1)
print(f"Wrote {len(episodes)} episodes")
