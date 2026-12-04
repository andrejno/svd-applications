#!/usr/bin/env python3
"""Reproducibly create the offline class-specific SVD digit classifier.

Dependencies (development only): numpy, scikit-learn.
The static website needs neither Python nor these packages.
Source: Alpaydin, E. & Kaynak, C. (1998), UCI Optical Recognition of
Handwritten Digits, https://doi.org/10.24432/C50P49, CC BY 4.0.
"""
from pathlib import Path
import json
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

ROOT = Path(__file__).resolve().parents[1]
SEED = 42
MAX_RANK = 24
DEFAULT_RANK = 12


def normalize_pixels(a):
    """Area-resample the ink bounding box to 8 rows / at most 7 columns.

    This is exactly the same piecewise-constant area integration as in JS.
    Pixel intensity range is [0,1]. Geometry is centered and aspect preserved.
    """
    pts = np.argwhere(a > 0.08)
    if len(pts) < 2:
        return np.zeros(64)
    y0, x0 = pts.min(0)
    y1, x1 = pts.max(0) + 1
    bh, bw = y1 - y0, x1 - x0
    scale = min(8 / bh, 7 / bw)
    th, tw = bh * scale, bw * scale
    dx, dy = (8 - tw) / 2, (8 - th) / 2
    out = np.zeros((8, 8))
    for oy in range(8):
        for ox in range(8):
            sy0 = max(y0, (oy - dy) / scale + y0)
            sy1 = min(y1, (oy + 1 - dy) / scale + y0)
            sx0 = max(x0, (ox - dx) / scale + x0)
            sx1 = min(x1, (ox + 1 - dx) / scale + x0)
            if sy1 <= sy0 or sx1 <= sx0:
                continue
            acc = 0.0
            for iy in range(int(np.floor(sy0)), int(np.ceil(sy1))):
                yy = max(0, min(sy1, iy + 1) - max(sy0, iy))
                for ix in range(int(np.floor(sx0)), int(np.ceil(sx1))):
                    xx = max(0, min(sx1, ix + 1) - max(sx0, ix))
                    acc += a[iy, ix] * yy * xx
            out[oy, ox] = acc * scale * scale
    return out.ravel()


def main():
    dataset = load_digits()
    raw = dataset.images / 16.0
    y = dataset.target
    X = np.array([normalize_pixels(a) for a in raw])
    train, test = train_test_split(np.arange(len(y)), test_size=0.25,
                                  stratify=y, random_state=SEED)
    models = []
    for label in range(10):
        samples = X[train][y[train] == label]
        mean = samples.mean(axis=0)
        _, s, vt = np.linalg.svd(samples - mean, full_matrices=False)
        # For sample-columns A=(samples-mean).T, U=vt.T.
        models.append({"mean": np.round(mean, 8).tolist(),
                       "basis": np.round(vt[:MAX_RANK], 8).tolist(),
                       "singularValues": np.round(s[:MAX_RANK], 8).tolist(),
                       "trainingCount": len(samples)})

    def classify(samples, rank):
        errors = []
        for model in models:
            mean = np.array(model["mean"])
            basis = np.array(model["basis"][:rank])
            centered = np.atleast_2d(samples) - mean
            residual = centered - (centered @ basis.T) @ basis
            errors.append(np.sum(residual ** 2, axis=1))
        return np.argmin(np.array(errors), axis=0)

    evaluation = []
    for rank in range(1, MAX_RANK + 1):
        pred = classify(X[test], rank)
        evaluation.append({"rank": rank, "correct": int(np.sum(pred == y[test])),
                           "total": len(test)})
    default_pred = classify(X[test], DEFAULT_RANK)
    samples = []
    for label in range(10):
        # A few representative held-out examples for an accessible button alternative.
        candidate_positions = np.flatnonzero((y[test] == label) & (default_pred == label))[:3]
        for pos in candidate_positions:
            ix = int(test[pos])
            samples.append({"label": label, "index": ix,
                            "pixels": dataset.images[ix].astype(int).ravel().tolist()})
    payload = {"dataset": "UCI Optical Recognition of Handwritten Digits",
               "source": "https://doi.org/10.24432/C50P49", "license": "CC BY 4.0",
               "seed": SEED, "trainingCount": len(train), "testCount": len(test),
               "maxRank": MAX_RANK, "defaultRank": DEFAULT_RANK,
               "models": models, "evaluation": evaluation, "samples": samples}
    target = ROOT / "data" / "digits-data.js"
    target.write_text("/* UCI digits: Alpaydin & Kaynak (1998), CC BY 4.0.\n"
                      "   Derived model and normalized samples: tools/train_digits.py. */\n"
                      "globalThis.SVDDigitData = " + json.dumps(payload, separators=(",", ":")) + ";\n",
                      encoding="utf-8")
    holdout = {"raw": dataset.images[test].astype(int).reshape(-1, 64).tolist(),
               "labels": y[test].tolist(), "indices": test.tolist(),
               "expected": default_pred.tolist(), "trainingIndices": train.tolist()}
    (ROOT / "tests" / "digits-holdout.json").write_text(json.dumps(holdout, separators=(",", ":")), encoding="utf-8")
    print(f"Training: {len(train)}, held-out: {len(test)}, rank: {DEFAULT_RANK}")
    print(f"Correct: {evaluation[DEFAULT_RANK-1]['correct']}/{len(test)}")
    print(f"Model bytes: {target.stat().st_size}")


if __name__ == "__main__":
    main()
