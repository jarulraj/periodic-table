"""Section 3.3: apply Holm's correction to the raw abstract tests in results.json."""
import csv
import sys


def holm(pvalues):
    """Step-down adjustment within one family, using unrounded p-values."""
    adjusted = {}
    highest = 0.0
    for i, (name, p) in enumerate(sorted(pvalues.items(), key=lambda item: (item[1], item[0]))):
        if not 0 <= p <= 1:
            raise ValueError(f"Invalid probability for {name}")
        highest = max(highest, (len(pvalues) - i) * p)
        adjusted[name] = min(1, highest)
    return adjusted


def abstract_report(tests, names, out):
    adjusted = holm({tag: row["two_sided_p"] for tag, row in tests.items()})
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(["tag", "principle", "papers", "mean_cosine", "null_mean",
                     "raw_two_sided_p", "holm_p", "holm_below_0.05"])
    for tag, p in adjusted.items():
        row = tests[tag]
        writer.writerow([tag, names[tag], row["papers"], row["mean_cosine"],
                         row["random_mean_cosine"], row["two_sided_p"], p, p < .05])


if __name__ == "__main__":
    from reproduce import ROOT, load, verify_files

    verify_files(ROOT, load(ROOT, "manifest.json"))
    tests = load(ROOT, "results.json")["abstract_principle_analysis"]["principles"]
    abstract_report(tests, load(ROOT, "principles.json"), sys.stdout)
