# CheatingKit task screen: GLiNER 2.5 on CPU, one JSON request per line on stdin,
# one JSON answer per line on stdout. Same worker shape as log's facts screen.
import json
import os
import sys
import time

KINDS = {
    "goal": "what I want to build or achieve overall in this project",
    "task": "a specific change, fix or step to do now",
    "constraint": "a limit: do not, only, keep, must, never",
    "correction": "actually, instead, that's wrong, changes an earlier instruction",
    "decision": "we chose or agreed to use a tool, approach or name",
    "question": "a question asking for an explanation",
    "none": "thanks, okay, chit-chat, a short reply",
}

ENTITIES = ["file path", "function", "command", "repository", "library", "error", "feature"]


def load(model_dir, threads):
    import torch
    from gliner2 import AutoExtractor

    if threads:
        torch.set_num_threads(threads)
    model = AutoExtractor.from_pretrained(model_dir)
    model.eval()
    return model


def schema_of(model):
    return model.create_schema().classification("kind", KINDS).entities(ENTITIES)


def kind_of(result):
    found = result.get("kind")
    if isinstance(found, dict):
        return found.get("label"), float(found.get("confidence") or 0)
    if isinstance(found, list) and found:
        first = found[0]
        if isinstance(first, dict):
            return first.get("label"), float(first.get("confidence") or 0)
        return str(first), 1.0
    if isinstance(found, str):
        return found, 1.0
    return None, 0.0


def flat_entities(result):
    out = []
    for label, items in (result.get("entities") or {}).items():
        for item in items or []:
            text = item.get("text") if isinstance(item, dict) else item
            if text:
                out.append({"label": label, "text": str(text)})
    return out


def answer(model, schema, request):
    texts = [str(t) for t in request.get("texts") or []]
    started = time.perf_counter()
    results = model.batch_extract(texts, schema, batch_size=int(request.get("batchSize") or 16), threshold=float(request.get("threshold") or 0.5), include_confidence=True) if texts else []
    ms = (time.perf_counter() - started) * 1000
    marks = []
    for result in results:
        kind, confidence = kind_of(result)
        marks.append({"kind": kind or "none", "confidence": confidence, "entities": flat_entities(result)})
    return {"ok": True, "ms": ms, "marks": marks}


def main():
    model_dir = sys.argv[1] if len(sys.argv) > 1 else ""
    threads = int(os.environ.get("CHEATINGKIT_SCREEN_THREADS") or 0)
    try:
        started = time.perf_counter()
        model = load(model_dir, threads)
        schema = schema_of(model)
        sys.stdout.write(json.dumps({"ok": True, "ready": True, "loadMs": (time.perf_counter() - started) * 1000}) + "\n")
        sys.stdout.flush()
    except Exception as error:
        sys.stdout.write(json.dumps({"ok": False, "error": f"{type(error).__name__}: {error}"}) + "\n")
        sys.stdout.flush()
        return
    for line in sys.stdin:
        if not line.strip():
            continue
        try:
            reply = answer(model, schema, json.loads(line))
        except Exception as error:
            reply = {"ok": False, "error": f"{type(error).__name__}: {error}"}
        sys.stdout.write(json.dumps(reply) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
