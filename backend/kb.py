"""Tiny dependency-free BM25 retrieval over the knowledge base markdown."""
import json
import math
import re
from collections import Counter
from pathlib import Path

DATA = Path(__file__).parent / "data"
STOP = set("a an the is are was be to of and or in on at for with do does you your i we me my it this that what how can will have has any about please tell there their".split())


def tokens(text: str):
    out = []
    for w in re.findall(r"[a-z0-9]+", text.lower()):
        if w in STOP or len(w) < 2:
            continue
        if len(w) > 3 and w.endswith("s"):
            w = w[:-1]
        out.append(w)
    return out


class KnowledgeBase:
    def __init__(self, path: Path = DATA / "knowledge_base.md"):
        self.chunks = []
        section = ""
        title, buf = None, []

        def flush():
            if title and buf:
                body = " ".join(buf).strip()
                self.chunks.append({"title": title, "section": section, "text": body})

        for line in path.read_text(encoding="utf-8").splitlines():
            if line.startswith("## "):
                flush(); title, buf = None, []
                section = line[3:].strip()
            elif line.startswith("### "):
                flush()
                title, buf = line[4:].strip(), []
            elif title and line.strip():
                buf.append(line.strip())
        flush()

        self.docs = [tokens(f"{c['title']} {c['title']} {c['text']}") for c in self.chunks]
        self.avgdl = sum(len(d) for d in self.docs) / max(len(self.docs), 1)
        df = Counter(t for d in self.docs for t in set(d))
        n = len(self.docs)
        self.idf = {t: math.log(1 + (n - f + 0.5) / (f + 0.5)) for t, f in df.items()}
        self.tf = [Counter(d) for d in self.docs]

    def search(self, query: str, k: int = 4):
        q = tokens(query)
        scored = []
        for i, tf in enumerate(self.tf):
            dl = len(self.docs[i])
            s = 0.0
            for t in q:
                if t in tf:
                    f = tf[t]
                    s += self.idf.get(t, 0) * f * 2.2 / (f + 1.2 * (0.25 + 0.75 * dl / self.avgdl))
            if s > 0:
                scored.append((s, i))
        scored.sort(reverse=True)
        return [self.chunks[i] for _, i in scored[:k]]


def load_campaigns():
    data = json.loads((DATA / "campaigns.json").read_text(encoding="utf-8"))
    return {c["id"]: c for c in data["campaigns"]}
