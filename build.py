"""Build the local study site using only the Python standard library."""
import argparse
import json
import shutil
import math
import re
import xml.etree.ElementTree as ET
from formula_math import render_latex
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
INLINE_LATEX = re.compile(r"\\\((.*?)\\\)")


def prepare_inline(item, key):
    parts = INLINE_LATEX.split(item[key])
    if len(parts) > 1:
        item[key + "Parts"] = [render_latex(part) if i % 2 else part for i, part in enumerate(parts)]


def build():
    data = {
        name: json.loads((ROOT / "content" / f"{name}.json").read_text(encoding="utf-8-sig"))
        for name in ("journeys", "sources", "glossary")
    }
    if [j["id"] for j in data["journeys"]] != list(range(1, 9)):
        raise ValueError("Expected eight journeys in curriculum order.")
    sources = {s["id"] for s in data["sources"]}
    terms = {t["term"] for t in data["glossary"]}
    for journey in data["journeys"]:
        for concept in journey["concepts"]:
            if not concept["refs"] or any(r["source"] not in sources or not r["section"] for r in concept["refs"]):
                raise ValueError(f"Missing citation in {concept['title']}")
        if set(journey["terms"]) - terms:
            raise ValueError(f"Unknown glossary term in journey {journey['id']}")
    data["courses"] = []
    question_ids = set()
    prompts = set()
    case_ids = set()
    illustrations = set()
    for journey in data["journeys"]:
        num = journey["id"]
        course = json.loads((ROOT / "content" / f"course-{num}.json").read_text(encoding="utf-8-sig"))
        cases = {case["id"]: case for case in course.get("cases", [])}
        if len(cases) != len(course.get("cases", [])) or case_ids.intersection(cases):
            raise ValueError(f"Duplicate case ID in journey {num}")
        case_ids.update(cases)
        for case_id, case in cases.items():
            sequence = [q["level"] for q in course["questions"] if q.get("case") == case_id]
            if not 3 <= len(sequence) <= 5 or sequence != sorted(sequence):
                raise ValueError(f"Invalid question sequence in case {case_id}")
        for item in [*cases.values(), *course["questions"]]:
            table = item.get("table")
            if table and (not table["headers"] or not table["rows"]
                          or any(len(row) != len(table["headers"]) for row in table["rows"])):
                raise ValueError(f"Invalid evidence table in {item['id']}")
            visual = item.get("visual")
            if visual:
                path = Path(visual["path"])
                if path.is_absolute() or not path.parts or path.parts[0] != "assets" or ".." in path.parts or path.suffix != ".svg":
                    raise ValueError(f"Unexpected assessment asset {path}")
                ET.parse(ROOT / path)
                illustrations.add(path)
        for item in course["lessons"] + course["questions"]:
            if not item["refs"] or any(r["source"] not in sources or not r["section"] for r in item["refs"]):
                raise ValueError(f"Missing reference in journey {num}")
        for lesson in course["lessons"]:
            prepare_inline(lesson, "example")
            for section in lesson["sections"]:
                prepare_inline(section, "text")
            path = Path(lesson["visual"])
            if path.parts[0] != "assets" or ".." in path.parts or path.suffix != ".svg":
                raise ValueError(f"Unexpected lesson asset {path}")
            ET.parse(ROOT / path)
            illustrations.add(path)
        for q in course["questions"]:
            prepare_inline(q, "prompt")
            prepare_inline(q, "explanation")
            if q["id"] in question_ids or not 1 <= q["lesson"] <= len(course["lessons"]):
                raise ValueError(f"Invalid question identity or lesson in {q['id']}")
            question_ids.add(q["id"])
            prompt = " ".join(q["prompt"].casefold().split())
            if not prompt or prompt in prompts or not q["explanation"].strip():
                raise ValueError(f"Missing explanation or duplicate prompt in {q['id']}")
            prompts.add(prompt)
            if (q["type"] == "H") != (q.get("case") in cases):
                raise ValueError(f"Invalid case link in {q['id']}")
            options, answers = q["options"], q["correct"]
            if not answers or len(set(answers)) != len(answers) or not 1 <= q["level"] <= 5:
                raise ValueError(f"Invalid answer or difficulty in {q['id']}")
            if q["type"] == "F":
                valid = len(answers) == 1 and math.isfinite(answers[0]) and not options
            else:
                valid = (q["type"] in "ABCDEGH" and len(options) == len(q["feedback"])
                         and all(isinstance(i, int) and 0 <= i < len(options) for i in answers)
                         and (q["type"] in "BC" or len(answers) == 1)
                         and (q["type"] != "A" or len(options) == 5))
            if not valid:
                raise ValueError(f"Invalid option mapping in {q['id']}")
        data["courses"].append(course)
    formulas = json.loads((ROOT / "content" / "formulas.json").read_text(encoding="utf-8-sig"))
    for formula in formulas:
        journey, lesson = formula["journey"], formula["lesson"]
        if not 1 <= journey <= 8 or not 1 <= lesson <= len(data["courses"][journey - 1]["lessons"]):
            raise ValueError(f"Invalid lesson for formula {formula['name']}")
        if not formula["refs"] or any(r["source"] not in sources or not r["section"] for r in formula["refs"]):
            raise ValueError(f"Missing source for formula {formula['name']}")
        for key in ("latex", "work"):
            formula[key + "Math"] = render_latex(formula[key])
        for variable in formula["variables"]:
            variable["math"] = render_latex(variable["symbol"])
    data["formulas"] = formulas
    OUT.mkdir(exist_ok=True)
    for filename in ("index.html", "app.js", "art.js", "study.js", "quiz.js", "styles.css", "study.css"):
        shutil.copyfile(ROOT / "ui" / filename, OUT / filename)
    (OUT / "assets").mkdir(exist_ok=True)
    for filename in ("mark.svg", "well-section.svg"):
        shutil.copyfile(ROOT / "assets" / filename, OUT / "assets" / filename)
    for path in illustrations:
        (OUT / path.parent).mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / path, OUT / path)
    (OUT / "content.js").write_text(
        "window.atlasContent = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8"
    )
    print(f"Built {len(data['journeys'])} journeys in {OUT}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--serve", action="store_true", help="Serve the built site on this computer.")
    parser.add_argument("--port", type=int, default=4173)
    args = parser.parse_args()
    build()
    if args.serve:
        with ThreadingHTTPServer(("127.0.0.1", args.port), partial(SimpleHTTPRequestHandler, directory=OUT)) as server:
            print(f"Open http://127.0.0.1:{args.port}/  (Ctrl+C to stop)", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass

