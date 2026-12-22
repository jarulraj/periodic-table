"""Section 3.2: compare the dominant principles after varying paper order."""
import csv
import sys

import numpy as np

from reproduce import ROOT, cluster, counts, load, project_inputs, require, tag_distances, verify_files


def leading_tags(cards, members):
    frequencies = counts([cards[i] for i in members], "core")
    # Include every tag tied for second place. A new tie changes the leading set.
    cutoff = sorted(frequencies.values(), reverse=True)[:2][-1]
    return {tag for tag, count in frequencies.items() if count >= cutoff}


def reordered_groups(distances, order):
    groups, _ = cluster(distances[np.ix_(order, order)], "C", cutoff=.90)
    # Convert positions in the shuffled matrix back to original paper indices.
    restored = [set(order[group]) for group in groups]
    return sorted(restored, key=lambda members: (-len(members), min(members)))


def best_match(original, candidates):
    # Match each reference group independently. Equal overlaps favor the larger
    # group, then the one containing the lowest paper number (the order above).
    return max(candidates, key=lambda other: len(original & other) / len(original | other))


def analyze(cards, groups, trials=100, seed=20261215):
    distances = tag_distances(cards)
    reference = reordered_groups(distances, np.arange(len(cards)))
    require([[cards[i]["id"] for i in sorted(group)] for group in reference]
            == [g["members"] for g in groups], "Published cluster membership differs")
    leaders = [leading_tags(cards, group) for group in reference]
    report = [
        {"cluster": g["group"], "papers": g["size"], "leading_tags": " ".join(sorted(tags)),
         "runs": trials, "same_leading_tags": 0, "same_members": 0}
        for g, tags in zip(groups, leaders)
    ]
    rng = np.random.default_rng(seed)
    for _ in range(trials):
        candidates = reordered_groups(distances, rng.permutation(len(cards)))
        for original, tags, row in zip(reference, leaders, report):
            match = best_match(original, candidates)
            row["same_leading_tags"] += leading_tags(cards, match) == tags
            row["same_members"] += match == original
    return report


if __name__ == "__main__":
    verify_files(ROOT, load(ROOT, "manifest.json"))
    rows = analyze(project_inputs(ROOT)[2023], load(ROOT, "results.json")["groups"])
    writer = csv.DictWriter(sys.stdout, fieldnames=rows[0].keys(), lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
