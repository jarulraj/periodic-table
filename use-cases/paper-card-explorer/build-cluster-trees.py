"""Export average-linkage merge order for the local explorer using reviewer-data/requirements.txt."""
import json
import sys
from pathlib import Path

import numpy as np
from scipy.cluster.hierarchy import linkage
from scipy.spatial.distance import squareform

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "reviewer-data"))
import reproduce as study


def main():
    root = study.ROOT
    cards = study.project_inputs(root)[2023]
    ids = [card["id"] for card in cards]
    abstract = study.embedding_distances(
        study.load(root, "abstracts.json"), study.load(root, "embedding_metadata.json"),
        np.load(root / "embeddings.npy", allow_pickle=False), ids,
    )
    results = study.load(root, "results.json")
    published = {"C": [g["members"] for g in results["groups"]], "E": results["abstract_groups"]}
    trees = {"min": 4, "max": 24}
    for mode, distances in (("C", study.tag_distances(cards)), ("E", abstract)):
        tree = linkage(squareform(distances), method="average")
        groups, _ = study.cluster(distances, mode, count=len(published[mode]))
        if [[ids[i] for i in group] for group in groups] != published[mode]:
            raise ValueError(f"Published memberships differ for {mode}")
        for k in range(trees["min"], trees["max"] + 1):
            if tree[-k, 2] >= tree[1-k, 2]:
                raise ValueError(f"{mode}: cutting at {k} clusters would split a tie")
        # Leaves are zero-based in numeric paper order. Each merge creates the next node.
        trees[mode] = tree[:, :2].astype(int).tolist()
    (HERE / "cluster-trees.json").write_text(json.dumps(trees, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
