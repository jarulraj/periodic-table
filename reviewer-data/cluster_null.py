"""Section 3.2: fixed-margin tag shuffles and a separate session-label check."""
import json
import random

import numpy as np
from scipy.cluster.hierarchy import linkage
from scipy.spatial.distance import pdist, squareform
from sklearn.metrics import silhouette_score

from holm import holm
from reproduce import ROOT, load, project_inputs, require, verify_files


def trade(rows, rounds, rng):
    # Curveball trades: keep shared tags and redistribute the rest between
    # paired papers, preserving the number of tags on each paper.
    indices = list(range(len(rows)))
    for _ in range(rounds):
        rng.shuffle(indices)
        for i, j in zip(indices[::2], indices[1::2]):
            a, b = rows[i], rows[j]
            common = a & b
            split = len(a) - len(common)
            pool = sorted(a ^ b)
            if 0 < split < len(pool):
                rng.shuffle(pool)
                rows[i] = common.union(pool[:split])
                rows[j] = common.union(pool[split:])


def partition(tree, k):
    # Stop after exactly n-k merges, even when several merges have equal height.
    n = len(tree) + 1
    labels = np.arange(n)
    for i, (a, b) in enumerate(tree[:n-k, :2].astype(int)):
        labels[(labels == a) | (labels == b)] = n + i
    return labels


def measure(distances, cross, k):
    labels = partition(linkage(distances, method="average"), k)
    return {
        "silhouette": float(silhouette_score(squareform(distances), labels, metric="precomputed")),
        "cross_session_pairs": int(np.count_nonzero((distances <= .25) & cross)),
    }, labels


def session_check(sessions, left, right, seed, permutations):
    # Keep pairs fixed. Shuffle labels on papers, since one paper can occur in several pairs.
    rng = np.random.default_rng(seed)
    counts = []
    for _ in range(permutations):
        shuffled = rng.permutation(sessions)
        counts.append(np.count_nonzero(shuffled[left] != shuffled[right]))
    return {"permutations": permutations, "seed": seed, "total_close": len(left),
            "observed_cross": int(np.count_nonzero(sessions[left] != sessions[right])),
            "mean": float(np.mean(counts))}


def analyze(cards, groups, trials=1000, rounds=40, seed=20261215, permutations=20000):
    rows = [set(card["core"]) for card in cards]
    columns = sorted(set.union(*rows))
    require(all(len(c["sessions"]) == 1 and c["sessions"][0] for c in cards),
            "Expected one session category per VLDB 2023 paper")
    sessions = np.array([c["sessions"][0] for c in cards])
    left, right = np.triu_indices(len(rows), 1)
    cross = sessions[left] != sessions[right]

    def encode(tags):
        return np.array([[tag in row for tag in columns] for row in tags], dtype=bool)

    matrix = encode(rows)
    margins = [matrix.sum(axis=i) for i in (0, 1)]
    distances = pdist(matrix, metric="jaccard")
    observed, labels = measure(distances, cross, len(groups))
    partition_ids = {frozenset(cards[i]["id"] for i in np.flatnonzero(labels == label))
                     for label in np.unique(labels)}
    require(partition_ids == {frozenset(g["members"]) for g in groups},
            "Fixed-count partition differs from the published groups")

    draws = {key: [] for key in observed}
    seeds = random.Random(seed)
    for _ in range(trials):
        # Independent restarts from the observed assignment. Trades replace sets in the copy.
        draw = rows.copy()
        trade(draw, rounds, random.Random(seeds.getrandbits(128)))
        matrix = encode(draw)
        for i, margin in enumerate(margins):
            require(np.array_equal(matrix.sum(axis=i), margin), "Tag or paper totals changed")
        metrics, _ = measure(pdist(matrix, metric="jaccard"), cross, len(groups))
        for key, value in metrics.items():
            draws[key].append(value)

    raw = {key: (1 + sum(v >= observed[key] for v in sample)) / (1 + trials)
           for key, sample in draws.items()}
    adjusted = holm(raw)
    close = distances <= .25
    return {
        "trials": trials, "rounds": rounds, "seed": seed, "clusters": len(groups),
        "tag_shuffle": {
            key: {"observed": value, "mean": float(np.mean(draws[key])),
                  "upper_tail_p": raw[key], "holm_p": adjusted[key]}
            for key, value in observed.items()
        },
        "session_shuffle": session_check(sessions, left[close], right[close], seed + 1, permutations),
    }


if __name__ == "__main__":
    verify_files(ROOT, load(ROOT, "manifest.json"))
    report = analyze(project_inputs(ROOT)[2023], load(ROOT, "results.json")["groups"])
    print(json.dumps(report, indent=2))
