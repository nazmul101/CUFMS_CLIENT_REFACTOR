"""Checks that the old product code (CCULB) appears only in allow-listed paths (S20 rename).

    python tools/naming/check_legacy_names.py [--repo .] [--allow tools/naming/legacy-names-allowlist.txt]

Runs `git grep -il <old code>` (tracked files, content) and `git ls-files` (file and folder names) and fails
(exit 1) when a path is not matched by a glob of the allow-list. Also lists allow-list entries that match
nothing any more, so the list does not grow stale. The same script is used in CUFMS_CORE,
CUFMS_ADMIN_PANNEL and CUFMS_CLIENT, each with its own allow-list.
"""
import argparse
import fnmatch
import os
import subprocess
import sys

OLD = "cculb"


def load(path):
    pats = []
    with open(path, encoding="utf-8") as f:
        for ln in f:
            ln = ln.split("#", 1)[0].strip()
            if ln:
                pats.append(ln)
    return pats


def git(repo, *args):
    r = subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True, encoding="utf-8")
    if r.returncode not in (0, 1):
        sys.exit(r.stderr)
    return [x for x in r.stdout.split("\0") if x]


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=os.path.normpath(os.path.join(here, "..", "..")))
    ap.add_argument("--allow", default=os.path.join(here, "legacy-names-allowlist.txt"))
    a = ap.parse_args()
    pats = load(a.allow)
    content = git(a.repo, "grep", "-z", "-il", "-I", OLD)          # text files
    binary = [p for p in git(a.repo, "grep", "-z", "-il", OLD) if p not in content]
    names = [p for p in git(a.repo, "ls-files", "-z") if OLD in p.lower()]
    hits = sorted(set(content) | set(binary) | set(names))
    bad = [p for p in hits if not any(fnmatch.fnmatchcase(p, g) for g in pats)]
    unused = [g for g in pats if not any(fnmatch.fnmatchcase(p, g) for p in hits)]
    print(f"{len(hits)} paths contain the old code, {len(hits) - len(bad)} allow-listed, {len(bad)} not")
    for p in bad:
        kind = "name" if p in names else "binary" if p in binary else "text"
        print(f"  NOT ALLOWED ({kind}): {p}")
    for g in unused:
        print(f"  unused allow-list entry: {g}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
