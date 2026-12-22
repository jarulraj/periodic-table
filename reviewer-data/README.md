# Comparing VLDB Papers by Design Principle

Which papers might we miss if we read only the papers in our own area?
We studied 234 papers from VLDB 2023 and compared the design principles
they used with those in 75 papers from VLDB 2003.

## A comparison to try

Consider two VLDB 2023 papers from different sessions:

- **Bulk FiBA** (`vldb2023-57`) shares tree traversals across insertions
  and finds a single boundary for a batch of evictions.
- **The declarative cluster manager** (`vldb2023-34`) updates views
  incrementally and rules out infeasible choices before calling a solver.

We assigned both papers the same two core principles: **Reuse of Prior Work**
and **Result-Preserving Work Avoidance**. They fall in the same principle
group (C2) and different abstract groups (E5 and E2).

Would you assign both principles to each paper? You can check our reasoning
and the passages we cite in [paper-cards.json](paper-cards.json), then use
[memberships.csv](memberships.csv) to find another pair.

## Reproduce the analysis

Run these commands from this directory with Python 3.10 to 3.12.
We used Python 3.10.6.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python reproduce.py
.venv/bin/python cluster_null.py
.venv/bin/python cluster_stability.py
.venv/bin/python holm.py
.venv/bin/python -m unittest -q test_reproduce
```

After installation, the analysis runs offline without an API key or Ollama.
Each script verifies file checksums. `reproduce.py` compares the recomputed
results with the published ones. To save a separate copy, add
`--output-dir /tmp/principle-review` to the `reproduce.py` command.
The three statistical checks print their results to standard output.

You should find 12 principle groups covering all 234 papers from 2023
and 38 principles with a core role in at least one paper from each year.

## How we prepared the cards

In the [full prompt](prompt.txt), the analyzer replaces `__PAPER_NUMBER__`
with the paper number and `__PAPER_TEXT__` with the extracted Markdown,
in that order. It sends one prompt at temperature 0.0 and requests
`application/json`.

| Corpus | What we could verify |
| --- | --- |
| VLDB 2023 | The analyzer default was `gemini-2.5-pro`. We do not have per-call records. |
| VLDB 2003 | All 75 generation records identify `gemini-2.5-pro`. |

We reproduce the analysis from the released cards. These include corrections
and updates to the table, such as the change from Rc (Reuse of Computation)
to Rw (Reuse of Prior Work). Running the prompt again would miss these edits.

To inspect the prompt for one paper, supply its Markdown text and paper
number to [analyze_paper.py](analyze_paper.py). This command runs offline:

```sh
.venv/bin/python analyze_paper.py paper.md --paper-number 57
```

To generate a new, unreviewed card, set `GEMINI_API_KEY` in your environment.
The `--output` option sends the paper to Gemini and may incur a charge.
The script defaults to `gemini-2.5-pro` and will not overwrite an existing file.

```sh
.venv/bin/python -m pip install google-genai==2.1.0
.venv/bin/python analyze_paper.py paper.md --paper-number 57 --output card-57.json
```

## How we compared the papers

**Principles.** We count each core principle once per card and exclude
supporting principles. The script checks that core tags match the website's
similarity tags. We cluster the 2023 papers using Jaccard distance between
sets of core principles, average linkage, and a distance cutoff of 0.90.
We process papers in numeric order and label groups C1 through C12 by
decreasing size, breaking ties by the lowest paper number.

**Abstracts.** We use cosine distance between Nomic embeddings and average
linkage, choosing 12 groups for comparison. We prefix each abstract with
`clustering: `, omit the title, and disable truncation.
[Embedding metadata](embedding_metadata.json) records the row order and
model digest.

**Sessions.** We use session labels only after forming the groups.
Abstract groups agree more closely with session categories than principle
groups do (adjusted mutual information of 0.261 and 0.044, respectively).
Agreement with the program tells us little about which comparisons a
reader will find useful.

The cards draw on full papers; the embeddings use abstracts alone.
Tag choices, tied merges, and the cutoff can affect group membership.
A group's frequent principles need not appear in every member.

## Checks on the clusters (Section 3.2)

**How often would papers share principles by chance?** [cluster_null.py](cluster_null.py)
shuffles core tags 1,000 times. Each run starts from the published cards
and makes 40 rounds of trades between randomly paired papers (seed 20261215).
Each paper keeps its tag count and each tag keeps its frequency. We apply
Holm's correction jointly to the two one-sided tests below.

| Measure | Observed | Mean after shuffling | Adjusted p |
| --- | ---: | ---: | ---: |
| Cross-session pairs with Jaccard similarity at least 0.75 | 33 | 15.7 | 0.004 |
| Mean silhouette at 12 clusters | 0.070 | 0.060 | 0.155 |

Close matches recur more often than the tag frequencies suggest. We find
weaker evidence for distinct cluster boundaries. Separately, we keep all
34 close pairs fixed and shuffle the session labels 20,000 times (seed
20261216). On average, 33.2 pairs cross sessions, close to the observed 33.

**Do the same principles characterize a cluster when its membership changes?**
[cluster_stability.py](cluster_stability.py) keeps the tags fixed and clusters
the papers in 100 random orders (seed 20261215) at the same 0.90 cutoff.
It matches each original cluster to the group with the highest Jaccard
similarity between their paper sets. C1, C2, and C3 retained the same two
leading principles in 92, 95, and 93 runs. We include all ties for second
place and compare sets, ignoring rank. The CSV reports exact membership
matches separately for all twelve clusters.

## Checks for individual principles (Section 3.3)

For each core principle shared by at least two VLDB 2023 papers, we compare
their mean pairwise abstract cosine similarity with that of 20,000 random
groups of the same size. We sample uniformly without replacement (seed 42),
process tags alphabetically, and reuse draws for equal group sizes.
We apply a plus-one correction to each inclusive tail and double the smaller
probability, capped at one. [holm.py](holm.py) adjusts the raw two-sided
p-values in [results.json](results.json) across the 41 eligible principles,
separately from the two cluster tests. The CSV reports both values.
Four principles show higher abstract similarity at adjusted p < 0.05:
Advisory Hinting, Hardware-Aware Design, Learned Approximation, and
Coordination Avoidance.

We also check whether each paper's nearest abstract shares the principle.
We exclude the paper itself and break ties by the lowest paper number.
The chance baseline is `(group size - 1) / 233`.

## Files

| File | Contents |
| --- | --- |
| [paper-cards.json](paper-cards.json), [principles.json](principles.json) | All 309 cards, evidence, principle names, and symbols. |
| [memberships.csv](memberships.csv), [clusters.txt](clusters.txt) | Both assignments per paper and the members of each principle group. |
| [results.json](results.json) | Frequencies, session agreement, example pairs, p-values, and nearest-paper IDs. |
| [abstracts.json](abstracts.json), [embeddings.npy](embeddings.npy) | Abstracts, links, checksums, and 234 cached vectors of 768 float64 values each. |
| [manifest.json](manifest.json) | Source revisions, model settings, and file checksums. |

Abstracts and metadata come from the [VLDB 2023 program](https://www.vldb.org/2023/?program-schedule).
Rights remain with the authors and publishers. We exclude full paper PDFs,
private correspondence, and credentials.
