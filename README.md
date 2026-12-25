# Periodic Table of Computer System Design Principles

#### [Joy Arulraj (Georgia Tech)](https://faculty.cc.gatech.edu/~jarulraj/)

System design is often taught through  solutions specific to particular domains, such as databases, operating systems, or computer architecture, each with its own methods and vocabulary. While this diversity is a strength, it can obscure cross-cutting principles that recur across domains. This paper proposes a preliminary taxonomy of system design principles distilled from several domains in computer systems. The goal is a shared, concise vocabulary that helps students, researchers, and practitioners reason about structure and trade-offs, compare designs across domains, and communicate choices more clearly.

## 1. INTRODUCTION

One of the rewards of working in computer systems is the field’s sheer diversity, spanning operating systems, databases, computer architecture, distributed systems, programming languages, networking, and more, each with a rich history. For newcomers, it can be challenging to spot connections across different domains due to the diversity of traditions and vocabularies: the same design principle may appear in different guises across domains.

For example, consider the classic paper on database isolation levels by Jim Gray et al. <a href="#user-content-ref-19">[19]</a>. It offers a careful account of concurrency-control mechanisms and the trade-offs between correctness and performance. Yet without prior exposure to similar issues in operating systems or computer architecture, the ideas can appear narrowly “about databases.” In reality, the same design principle, [Consistency Relaxation (Cr)](#user-content-principle-cr), reappears across systems in different guises -- from weakly ordered memory hierarchies to eventual-consistency protocols in distributed systems. When each community uses its own terms and exemplars, newcomers may find it difficult to recognize the underlying design principles. This fragmentation increases cognitive overhead, as the same trade-off must be relearned in each context.

This is a broader pattern: systems research is rich in practical insight but lighter on shared conceptual scaffolding. Across domains, similar challenges recur, such as managing concurrency, ensuring consistency, and adapting to change, while the framing and vocabulary often differ. As a result, deep connections between seemingly disparate domains can remain relatively obscure.

This article is a small step toward bridging those gaps. Borrowing Mendeleev’s metaphor, we present a "periodic table" of recurring system design principles. The goal is not a rigid taxonomy but a working vocabulary: a concise way to annotate papers, lectures, and design documents with the fundamental principles they employ. The aim is to surface structure that already exists in computer systems, so that students can form a more coherent mental map, researchers can situate contributions with precision, and practitioners can discuss design choices across domains with greater clarity.

## 2. METHODOLOGY

We identified principles by going over 100+ influential papers across operating systems, computer architecture, databases, networking, programming languages, security, and other domains in computer systems. These papers were chosen for historical significance and ongoing relevance, such as classic papers on concurrency control <a href="#user-content-ref-19">[19]</a> and consensus <a href="#user-content-ref-27">[27]</a>, and more recent work on using machine learning inside systems <a href="#user-content-ref-24">[24]</a> and designing systems for the cloud <a href="#user-content-ref-7">[7]</a>.

For each paper we asked: what is the underlying high-level design principle? Across domains, independent systems often converged not on mechanisms but on shared design principles: for example, [relaxing consistency](#user-content-principle-cr) to improve performance or [lifting abstractions](#user-content-principle-al) to enhance usability. 

To qualify as a system design principle, it must satisfy two conditions:

1. **Abstract** – The principle must be independent of specific technologies or implementations.  
2. **Generality** – The principle must show up across different domains (e.g., database systems, operating systems, programming languages).

This analysis does not aim to catalogue every principle, but to surface many of those with lasting, general-purpose value.

## 3. THE DESIGN PRINCIPLE TABLE

We have curated a structured set of 60 general-purpose design principles distilled from the systems literature. As shown in Table 1, they are organised into thematic groups that mirror familiar axes of system design.

Each principle is tagged with a short symbol (e.g., [`Co`](#user-content-principle-co) for composability, [`Op`](#user-content-principle-op) for optimistic design) for quick reference. We emphasise **design intent** rather than prescribing mechanisms: instead of “use this locking protocol” or “optimise this query plan,” the principles state aims such as “preserve correctness under concurrency” or “prioritise the common case,” leaving concrete realisations to specific domains.

## Table of Contents

- [<img src="assets/swatches/structure.svg" width="14" height="14" alt=""> Group 1: Structure](#user-content-group-1-structure): *Control complexity by choosing boundaries that make parts understandable, replaceable, and extensible.*
- [<img src="assets/swatches/efficiency.svg" width="14" height="14" alt=""> Group 2: Efficiency](#user-content-group-2-efficiency): *Improve performance by reducing unnecessary work and matching effort to dominant costs.*
- [<img src="assets/swatches/semantics.svg" width="14" height="14" alt=""> Group 3: Semantics](#user-content-group-3-semantics): *Make behavior explicit enough to reason about, transform, preserve, or deliberately relax.*
- [<img src="assets/swatches/distribution.svg" width="14" height="14" alt=""> Group 4: Distribution](#user-content-group-4-distribution): *Manage state, computation, and coordination when a system spans machines.*
- [<img src="assets/swatches/planning.svg" width="14" height="14" alt=""> Group 5: Planning](#user-content-group-5-planning): *Turn goals and constraints into concrete choices among alternative designs or executions.*
- [<img src="assets/swatches/operability.svg" width="14" height="14" alt=""> Group 6: Operability](#user-content-group-6-operability): *Keep systems understandable and adjustable as workloads, resources, and requirements change.*
- [<img src="assets/swatches/reliability.svg" width="14" height="14" alt=""> Group 7: Reliability](#user-content-group-7-reliability): *Preserve acceptable behavior and progress under failure, interference, concurrency, resource contention, and weaker guarantees.*
- [<img src="assets/swatches/security.svg" width="14" height="14" alt=""> Group 8: Security](#user-content-group-8-security): *Limit authority, isolate effects, and reduce what attackers can predict or infer.*

<a id="principle-table"></a>

<table>
  <thead>
    <tr>
      <th align="left"><a href="#user-content-group-1-structure"><img src="assets/headings/structure.svg" alt="Structure" align="middle"></a></th>
      <th align="left"><a href="#user-content-group-2-efficiency"><img src="assets/headings/efficiency.svg" alt="Efficiency" align="middle"></a></th>
      <th align="left"><a href="#user-content-group-3-semantics"><img src="assets/headings/semantics.svg" alt="Semantics" align="middle"></a></th>
      <th align="left"><a href="#user-content-group-4-distribution"><img src="assets/headings/distribution.svg" alt="Distribution" align="middle"></a></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="#user-content-principle-co"><img src="assets/tiles/co.svg" width="194" alt="1. Co - Composability" title="1. Co - Composability" align="middle"></a></td>
      <td><a href="#user-content-principle-bo"><img src="assets/tiles/bo.svg" width="201" alt="10. Bo - Bottleneck-Oriented Optimisation" title="10. Bo - Bottleneck-Oriented Optimisation" align="middle"></a></td>
      <td><a href="#user-content-principle-al"><img src="assets/tiles/al.svg" width="201" alt="21. Al - Abstraction Lifting" title="21. Al - Abstraction Lifting" align="middle"></a></td>
      <td><a href="#user-content-principle-cz"><img src="assets/tiles/cz.svg" width="201" alt="28. Cz - Coordination Avoidance" title="28. Cz - Coordination Avoidance" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-ex"><img src="assets/tiles/ex.svg" width="194" alt="2. Ex - Extensibility" title="2. Ex - Extensibility" align="middle"></a></td>
      <td><a href="#user-content-principle-cc"><img src="assets/tiles/cc.svg" width="201" alt="11. Cc - Common-Case Specialization" title="11. Cc - Common-Case Specialization" align="middle"></a></td>
      <td><a href="#user-content-principle-fs"><img src="assets/tiles/fs.svg" width="201" alt="22. Fs - Formal Specification" title="22. Fs - Formal Specification" align="middle"></a></td>
      <td><a href="#user-content-principle-dc"><img src="assets/tiles/dc.svg" width="201" alt="29. Dc - Decentralised Control" title="29. Dc - Decentralised Control" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-gr"><img src="assets/tiles/gr.svg" width="194" alt="3. Gr - Generalized Design" title="3. Gr - Generalized Design" align="middle"></a></td>
      <td><a href="#user-content-principle-dv"><img src="assets/tiles/dv.svg" width="201" alt="12. Dv - Divide and Conquer" title="12. Dv - Divide and Conquer" align="middle"></a></td>
      <td><a href="#user-content-principle-ig"><img src="assets/tiles/ig.svg" width="201" alt="23. Ig - Invariant-Guided Transformation" title="23. Ig - Invariant-Guided Transformation" align="middle"></a></td>
      <td><a href="#user-content-principle-fp"><img src="assets/tiles/fp.svg" width="201" alt="30. Fp - Function Placement" title="30. Fp - Function Placement" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-mo"><img src="assets/tiles/mo.svg" width="194" alt="4. Mo - Modularity" title="4. Mo - Modularity" align="middle"></a></td>
      <td><a href="#user-content-principle-ha"><img src="assets/tiles/ha.svg" width="201" alt="13. Ha - Hardware-Aware Design" title="13. Ha - Hardware-Aware Design" align="middle"></a></td>
      <td><a href="#user-content-principle-iv"><img src="assets/tiles/iv.svg" width="201" alt="24. Iv - Independent Verifiability" title="24. Iv - Independent Verifiability" align="middle"></a></td>
      <td><a href="#user-content-principle-lo"><img src="assets/tiles/lo.svg" width="201" alt="31. Lo - Locality of Reference" title="31. Lo - Locality of Reference" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-pd"><img src="assets/tiles/pd.svg" width="194" alt="5. Pd - Probabilistic Design" title="5. Pd - Probabilistic Design" align="middle"></a></td>
      <td><a href="#user-content-principle-la"><img src="assets/tiles/la.svg" width="201" alt="14. La - Learned Approximation" title="14. La - Learned Approximation" align="middle"></a></td>
      <td><a href="#user-content-principle-lu"><img src="assets/tiles/lu.svg" width="201" alt="25. Lu - Language Homogeneity" title="25. Lu - Language Homogeneity" align="middle"></a></td>
      <td><a href="#user-content-principle-lt"><img src="assets/tiles/lt.svg" width="201" alt="32. Lt - Location Transparency" title="32. Lt - Location Transparency" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-pm"><img src="assets/tiles/pm.svg" width="194" alt="6. Pm - Policy/Mechanism Separation" title="6. Pm - Policy/Mechanism Separation" align="middle"></a></td>
      <td><a href="#user-content-principle-oa"><img src="assets/tiles/oa.svg" width="201" alt="15. Oa - Overhead Amortization" title="15. Oa - Overhead Amortization" align="middle"></a></td>
      <td><a href="#user-content-principle-qr"><img src="assets/tiles/qr.svg" width="201" alt="26. Qr - Quality Relaxation" title="26. Qr - Quality Relaxation" align="middle"></a></td>
      <td></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-rv"><img src="assets/tiles/rv.svg" width="194" alt="7. Rv - Resource Virtualization" title="7. Rv - Resource Virtualization" align="middle"></a></td>
      <td><a href="#user-content-principle-op"><img src="assets/tiles/op.svg" width="201" alt="16. Op - Optimistic Design" title="16. Op - Optimistic Design" align="middle"></a></td>
      <td><a href="#user-content-principle-se"><img src="assets/tiles/se.svg" width="201" alt="27. Se - Semantically Explicit Interfaces" title="27. Se - Semantically Explicit Interfaces" align="middle"></a></td>
      <td></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-si"><img src="assets/tiles/si.svg" width="194" alt="8. Si - Simplicity" title="8. Si - Simplicity" align="middle"></a></td>
      <td><a href="#user-content-principle-rs"><img src="assets/tiles/rs.svg" width="201" alt="17. Rs - Resource Substitution" title="17. Rs - Resource Substitution" align="middle"></a></td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-sr"><img src="assets/tiles/sr.svg" width="194" alt="9. Sr - Scope Restriction" title="9. Sr - Scope Restriction" align="middle"></a></td>
      <td><a href="#user-content-principle-rw"><img src="assets/tiles/rw.svg" width="201" alt="18. Rw - Reuse of Prior Work" title="18. Rw - Reuse of Prior Work" align="middle"></a></td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td></td>
      <td><a href="#user-content-principle-sc"><img src="assets/tiles/sc.svg" width="201" alt="19. Sc - Scalability" title="19. Sc - Scalability" align="middle"></a></td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td></td>
      <td><a href="#user-content-principle-wv"><img src="assets/tiles/wv.svg" width="201" alt="20. Wv - Result-Preserving Work Avoidance" title="20. Wv - Result-Preserving Work Avoidance" align="middle"></a></td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <th align="left"><a href="#user-content-group-5-planning"><img src="assets/headings/planning.svg" alt="Planning" align="middle"></a></th>
      <th align="left"><a href="#user-content-group-6-operability"><img src="assets/headings/operability.svg" alt="Operability" align="middle"></a></th>
      <th align="left"><a href="#user-content-group-7-reliability"><img src="assets/headings/reliability.svg" alt="Reliability" align="middle"></a></th>
      <th align="left"><a href="#user-content-group-8-security"><img src="assets/headings/security.svg" alt="Security" align="middle"></a></th>
    </tr>
    <tr>
      <td><a href="#user-content-principle-ah"><img src="assets/tiles/ah.svg" width="196" alt="33. Ah - Advisory Hinting" title="33. Ah - Advisory Hinting" align="middle"></a></td>
      <td><a href="#user-content-principle-ad"><img src="assets/tiles/ad.svg" width="194" alt="41. Ad - Adaptive Processing" title="41. Ad - Adaptive Processing" align="middle"></a></td>
      <td><a href="#user-content-principle-at"><img src="assets/tiles/at.svg" width="196" alt="47. At - Atomic Execution" title="47. At - Atomic Execution" align="middle"></a></td>
      <td><a href="#user-content-principle-ac"><img src="assets/tiles/ac.svg" width="201" alt="53. Ac - Access Control and Auditing" title="53. Ac - Access Control and Auditing" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-bb"><img src="assets/tiles/bb.svg" width="196" alt="34. Bb - Black-Box Tuning" title="34. Bb - Black-Box Tuning" align="middle"></a></td>
      <td><a href="#user-content-principle-au"><img src="assets/tiles/au.svg" width="194" alt="42. Au - Automation and Autonomy" title="42. Au - Automation and Autonomy" align="middle"></a></td>
      <td><a href="#user-content-principle-cr"><img src="assets/tiles/cr.svg" width="196" alt="48. Cr - Consistency Relaxation" title="48. Cr - Consistency Relaxation" align="middle"></a></td>
      <td><a href="#user-content-principle-cf"><img src="assets/tiles/cf.svg" width="201" alt="54. Cf - Conservative Defaults" title="54. Cf - Conservative Defaults" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-cm"><img src="assets/tiles/cm.svg" width="196" alt="35. Cm - Cost-based Planning" title="35. Cm - Cost-based Planning" align="middle"></a></td>
      <td><a href="#user-content-principle-ec"><img src="assets/tiles/ec.svg" width="194" alt="43. Ec - Elasticity" title="43. Ec - Elasticity" align="middle"></a></td>
      <td><a href="#user-content-principle-fa"><img src="assets/tiles/fa.svg" width="196" alt="49. Fa - Fair Resource Allocation" title="49. Fa - Fair Resource Allocation" align="middle"></a></td>
      <td><a href="#user-content-principle-lp"><img src="assets/tiles/lp.svg" width="201" alt="55. Lp - Least Privilege" title="55. Lp - Least Privilege" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-cp"><img src="assets/tiles/cp.svg" width="196" alt="36. Cp - Constraint-based Planning" title="36. Cp - Constraint-based Planning" align="middle"></a></td>
      <td><a href="#user-content-principle-ev"><img src="assets/tiles/ev.svg" width="194" alt="44. Ev - Evolvability" title="44. Ev - Evolvability" align="middle"></a></td>
      <td><a href="#user-content-principle-ft"><img src="assets/tiles/ft.svg" width="196" alt="50. Ft - Fault Tolerance" title="50. Ft - Fault Tolerance" align="middle"></a></td>
      <td><a href="#user-content-principle-ls"><img src="assets/tiles/ls.svg" width="201" alt="56. Ls - Leakage Shaping" title="56. Ls - Leakage Shaping" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-df"><img src="assets/tiles/df.svg" width="196" alt="37. Df - Deferred Commitment" title="37. Df - Deferred Commitment" align="middle"></a></td>
      <td><a href="#user-content-principle-ho"><img src="assets/tiles/ho.svg" width="194" alt="45. Ho - Human Observability" title="45. Ho - Human Observability" align="middle"></a></td>
      <td><a href="#user-content-principle-is"><img src="assets/tiles/is.svg" width="196" alt="51. Is - Isolation for Correctness" title="51. Is - Isolation for Correctness" align="middle"></a></td>
      <td><a href="#user-content-principle-sa"><img src="assets/tiles/sa.svg" width="201" alt="57. Sa - Safety by Construction" title="57. Sa - Safety by Construction" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-ep"><img src="assets/tiles/ep.svg" width="196" alt="38. Ep - Equivalence-based Planning" title="38. Ep - Equivalence-based Planning" align="middle"></a></td>
      <td><a href="#user-content-principle-wa"><img src="assets/tiles/wa.svg" width="194" alt="46. Wa - Workload-Aware Optimisation" title="46. Wa - Workload-Aware Optimisation" align="middle"></a></td>
      <td><a href="#user-content-principle-sm"><img src="assets/tiles/sm.svg" width="196" alt="52. Sm - Safety Margin" title="52. Sm - Safety Margin" align="middle"></a></td>
      <td><a href="#user-content-principle-sy"><img src="assets/tiles/sy.svg" width="201" alt="58. Sy - Security via Isolation" title="58. Sy - Security via Isolation" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-gd"><img src="assets/tiles/gd.svg" width="196" alt="39. Gd - Goal-Directed Planning" title="39. Gd - Goal-Directed Planning" align="middle"></a></td>
      <td></td>
      <td></td>
      <td><a href="#user-content-principle-tq"><img src="assets/tiles/tq.svg" width="201" alt="59. Tq - Trust via Quorum" title="59. Tq - Trust via Quorum" align="middle"></a></td>
    </tr>
    <tr>
      <td><a href="#user-content-principle-rd"><img src="assets/tiles/rd.svg" width="196" alt="40. Rd - Reduction" title="40. Rd - Reduction" align="middle"></a></td>
      <td></td>
      <td></td>
      <td><a href="#user-content-principle-un"><img src="assets/tiles/un.svg" width="201" alt="60. Un - Adversarial Unpredictability" title="60. Un - Adversarial Unpredictability" align="middle"></a></td>
    </tr>
    <tr>
      <td colspan="4" align="center"><strong>Table&nbsp;1.</strong>&nbsp;The&nbsp;60&nbsp;design&nbsp;principles&nbsp;are&nbsp;grouped&nbsp;by&nbsp;design&nbsp;intent&nbsp;and&nbsp;listed&nbsp;by&nbsp;symbol&nbsp;within&nbsp;each&nbsp;family.</td>
    </tr>
  </tbody>
</table>


<a id="group-1-structure"></a>

## <img src="assets/swatches/structure.svg" width="14" height="14" alt=""> Group 1: Structure

<a id="principle-si"></a>
<img src="assets/symbols/si.svg" width="36" height="22" alt="Si" align="absmiddle"> **Simplicity**

Choose the simplest system design that meets current needs; resist complexity, such as additional layers, services, or generality added "just in case", until evidence shows benefit. 

**Illustrative Paper:** Avoid premature architectural optimisation of the system <a href="#user-content-ref-25">[25]</a>.

**Real-World Analogy:** A small café that serves one customer at a time hands each drink directly to the customer, eliminating the need for an order-tracking system.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-mo"></a>
<img src="assets/symbols/mo.svg" width="36" height="22" alt="Mo" align="absmiddle"> **Modularity**

Partition the system into cohesive units with minimal interfaces, so that each unit can be reasoned about, replaced, or evolved independently. This principle focuses on decomposition: choosing boundaries to favor clear separation of concerns so that each responsibility sits in one module.

**Illustrative Paper:** The OSI model decomposes communication into standardised layers with well-defined boundaries that permit independent development and substitution <a href="#user-content-ref-50">[50]</a>.

**Real-World Analogy:** A mechanic can replace a taxi’s battery (module) without modifying the rest of its electrical system, provided the new battery has compatible terminals and voltage (interface).

**Compare:** Designers can make parts independently replaceable (**Mo**), combine them across models ([Co](#user-content-principle-co "Composability")), provide ports for new accessories ([Ex](#user-content-principle-ex "Extensibility")), and preserve compatibility across upgrades ([Ev](#user-content-principle-ev "Evolvability")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-co"></a>
<img src="assets/symbols/co.svg" width="36" height="22" alt="Co" align="absmiddle"> **Composability**

Design components that can be safely and flexibly recombined; rely on explicit contracts and type-constrained interfaces so that every legal composition remains correct, letting components be assembled like interchangeable bricks. Unlike modularity, this principle focuses on re-composition: making sure the components can be combined safely and flexibly.

**Illustrative Paper:** Unix programs (e.g., grep, sort, uniq) read from stdin and write to stdout, letting the user compose complex text processing pipelines <a href="#user-content-ref-43">[43]</a>.

**Real-World Analogy:** LEGO bricks (components) share a standard connector (interface), allowing you to combine the same bricks in different ways to build a house, a bridge, or a car.

**Compare:** A builder can replace a single brick ([Mo](#user-content-principle-mo "Modularity")), assemble the same bricks into different models (**Co**), or add a motor through a standard connector ([Ex](#user-content-principle-ex "Extensibility")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-ex"></a>
<img src="assets/symbols/ex.svg" width="36" height="22" alt="Ex" align="absmiddle"> **Extensibility**

Design systems to allow safe user-defined extensions, such as plug-ins, without requiring changes to the system core. When extensions come from untrusted parties, isolate them through sandboxing to preserve safety.

**Illustrative Paper:** Unix also illustrates extensibility: new programs can be added by the user without kernel changes <a href="#user-content-ref-43">[43]</a>.

**Real-World Analogy:** A kitchen stand mixer has an attachment port (extension point) that lets you add a pasta roller or meat grinder without modifying the mixer itself.

**Compare:** A mixer can have a replaceable motor ([Mo](#user-content-principle-mo "Modularity")), accept different combinations of bowls and beaters ([Co](#user-content-principle-co "Composability")), and gain a new function through a pasta attachment (**Ex**).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-pm"></a>
<img src="assets/symbols/pm.svg" width="36" height="22" alt="Pm" align="absmiddle"> **Policy/Mechanism Separation**

Separate what should be done (policy) from how it is carried out (mechanism) by exposing a common interface through which multiple policies can plug into the same mechanism.

**Illustrative Paper:** Hydra has a kernel of generic mechanisms (scheduling, paging, protection) and moved resource-allocation policies to user-level modules <a href="#user-content-ref-34">[34]</a>.

**Real-World Analogy:** A taxi’s navigation system can choose the fastest route, the shortest route, or a toll-free route (policies) using the same routing engine (mechanism).

**Compare:** The passenger specifies a destination ([Al](#user-content-principle-al "Abstraction Lifting")) and may suggest a shortcut ([Ah](#user-content-principle-ah "Advisory Hinting")). The driver can switch from minimizing travel time to minimizing distance without changing the routing engine (**Pm**).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-gr"></a>
<img src="assets/symbols/gr.svg" width="36" height="22" alt="Gr" align="absmiddle"> **Generalized Design**

Design a single core with explicit variation points like types, knobs, or plug-ins, so that it can serve many use cases without duplication, but specialise when doing so yields meaningful gains in performance, accuracy, or clarity.

**Illustrative Paper:** The C++ Standard Template Library is a collection of containers, iterators, and algorithms parameterized by templates <a href="#user-content-ref-47">[47]</a>. Postgres allows users to add types and operators to the core database system <a href="#user-content-ref-48">[48]</a>.

**Real-World Analogy:** An adjustable wrench uses a single movable jaw (configurable parameter) to fit nuts and bolts of different sizes, replacing an entire set of fixed-size wrenches.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-pd"></a>
<img src="assets/symbols/pd.svg" width="36" height="22" alt="Pd" align="absmiddle"> **Probabilistic Design**

Introduce controlled randomness to gain efficiency, scalability, or simplicity while accepting a small, quantified risk of error or loss.

**Illustrative Paper:** Routers treat queue length as a probability signal: as the queue grows, they drop incoming packets with increasing probability, proactively signalling congestion <a href="#user-content-ref-14">[14]</a>.

**Real-World Analogy:** A factory tests 50 randomly selected light bulbs from a batch of 1,000 instead of testing every bulb. If 10% are defective, the probability of missing all defective bulbs is below 0.5% (quantified risk).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-rv"></a>
<img src="assets/symbols/rv.svg" width="36" height="22" alt="Rv" align="absmiddle"> **Resource Virtualization**

Separate logical resources from their physical backing so that the backing can be shared or reassigned while preserving client-visible behaviour.

**Illustrative Paper:** A virtual machine presents a machine interface to a guest while its monitor controls the physical resources. Popek and Goldberg formalize conditions for equivalent program behaviour, resource control, and efficient execution <a href="#user-content-ref-42">[42]</a>.

**Real-World Analogy:** A hotel guarantees you a parking space throughout your stay (logical resource). When you drive out, the valet can assign your spot to another guest and park your car in a different spot when you return (reassignment of physical resources).

**Compare:** The valet can reassign a guest’s parking spot (**Rv**). The guest can retrieve the car without knowing where it is parked ([Lt](#user-content-principle-lt "Location Transparency")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-sr"></a>
<img src="assets/symbols/sr.svg" width="36" height="22" alt="Sr" align="absmiddle"> **Scope Restriction**

Restrict the operations a system supports so its implementation can rely on properties shared by every supported case. Choose restrictions that still let users express the intended workloads <a href="#user-content-ref-57">[57]</a>.

**Illustrative Paper:** MapReduce constrains how tasks exchange data. Mappers emit key-value pairs, and the runtime groups values by key for reducers. Because the application follows this data flow, the runtime can partition and schedule the work across machines <a href="#user-content-ref-12">[12]</a>.

**Real-World Analogy:** A business card printing service lets customers edit the text but not move or resize the fields (restricted operations). This allows the printer to use the same layout for every order.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="group-2-efficiency"></a>

## <img src="assets/swatches/efficiency.svg" width="14" height="14" alt=""> Group 2: Efficiency

<a id="principle-sc"></a>
<img src="assets/symbols/sc.svg" width="36" height="22" alt="Sc" align="absmiddle"> **Scalability**

Design the system to handle growth in data, traffic, or nodes with near-linear cost or latency.

**Illustrative Paper:** MapReduce scales across nodes by dividing work into parallel tasks and aggregating results with minimal coordination <a href="#user-content-ref-12">[12]</a>.

**Real-World Analogy:** A supermarket can serve roughly twice as many customers per hour by opening twice as many independently staffed checkout counters.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-rc"></a>
<a id="principle-rw"></a>
<img src="assets/symbols/rw.svg" width="36" height="22" alt="Rw" align="absmiddle"> **Reuse of Prior Work**

Reuse computed results, fetched data, or derived state to avoid repeating computation or data access.

**Illustrative Paper:** Sprite retains file data in client and server caches, avoiding repeated disk reads and network transfers <a href="#user-content-ref-51">[51]</a>. An index similarly reuses maintained search structure across lookups <a href="#user-content-ref-2">[2]</a>.

**Real-World Analogy:** A librarian compiles a reading list on the American Civil War for a student. When another student asks for recommendations on the same topic, the librarian shares the existing list (prior work) instead of repeating the search.

**Compare:** The librarian reuses a reading list from an earlier search (**Rw**). A reader can skip irrelevant aisles during a new search ([Wv](#user-content-principle-wv "Result-Preserving Work Avoidance")) or return several books in one trip ([Oa](#user-content-principle-oa "Overhead Amortization")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-wv"></a>
<img src="assets/symbols/wv.svg" width="36" height="22" alt="Wv" align="absmiddle"> **Result-Preserving Work Avoidance**

Skip computation that would not alter externally observable results. Examples include lazy evaluation and predicate short-circuiting.

**Illustrative Paper:** Lazy evaluation defers work until a value is demanded, eliminating useless computation <a href="#user-content-ref-21">[21]</a>.

**Real-World Analogy:** In a library organized by subject, a reader looking for a physics textbook can safely skip the history and literature aisles (avoided work).

**Compare:** Skipping irrelevant aisles saves work even on a first search (**Wv**). Reusing a reading list saves work on subsequent searches ([Rw](#user-content-principle-rw "Reuse of Prior Work")), while returning books together saves trips ([Oa](#user-content-principle-oa "Overhead Amortization")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-oa"></a>
<img src="assets/symbols/oa.svg" width="36" height="22" alt="Oa" align="absmiddle"> **Overhead Amortization**

Organize multiple useful operations to share setup, invocation, or coordination costs, reducing overhead per operation while respecting required behavior, latency, and resource limits.

**Illustrative Paper:** DeWitt et al. use group commit to commit several transactions with one log write, spreading persistence overhead across their commits <a href="#user-content-ref-54">[54]</a>.

**Real-World Analogy:** A reader returns five books in a single trip to the library, spreading the travel time (fixed overhead) across all five returns.

**Compare:** Returning five books in one trip reduces the travel time per book (**Oa**). A reader can also reuse a reading list ([Rw](#user-content-principle-rw "Reuse of Prior Work")) or skip irrelevant aisles ([Wv](#user-content-principle-wv "Result-Preserving Work Avoidance")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-cc"></a>
<img src="assets/symbols/cc.svg" width="36" height="22" alt="Cc" align="absmiddle"> **Common-Case Specialization**

Detect the execution paths or data items that dominate run-time ("hot spots") and create a streamlined fast path just for them, while a slower, general path still handles every case correctly.

**Illustrative Paper:** Caching the target method for the receiver class on the first call, so that subsequent calls on that common receiver hit the fast path; uncommon classes fall back to the full method-lookup routine <a href="#user-content-ref-6">[6]</a>.

**Real-World Analogy:** At a toll plaza where most vehicles have electronic passes (common case), dedicated lanes let them pay without stopping (fast path). Staffed booths serve drivers without a pass or whose pass cannot be read (fallback).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-bo"></a>
<img src="assets/symbols/bo.svg" width="36" height="22" alt="Bo" align="absmiddle"> **Bottleneck-Oriented Optimisation**

Profile end-to-end performance, locate the tightest resource constraint, and focus improvement effort there until another stage becomes the limiter.

**Illustrative Paper:** Rare 99th-percentile stragglers bottleneck latency, and replicated requests help cut tail response times <a href="#user-content-ref-11">[11]</a>.

**Real-World Analogy:** A bottling plant can fill 1,000 bottles per hour but label only 600 (bottleneck). Adding another labeling machine increases production, whereas adding another filling machine does not.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-rs"></a>
<img src="assets/symbols/rs.svg" width="36" height="22" alt="Rs" align="absmiddle"> **Resource Substitution**

Change the representation or execution strategy to spend more of an available resource and relieve a tighter resource constraint, while preserving required behaviour.

**Illustrative Paper:** Gray and Putzolu use access frequency and resource costs to determine when extra memory is worth the disk accesses or CPU work it saves <a href="#user-content-ref-53">[53]</a>.

**Real-World Analogy:** Movers disassemble furniture before loading it into a truck and reassemble it at the destination, trading additional labor (available resource) for less cargo space (tighter resource constraint).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-ha"></a>
<img src="assets/symbols/ha.svg" width="36" height="22" alt="Ha" align="absmiddle"> **Hardware-Aware Design**

Shape algorithms and data structures to the latency, bandwidth, parallelism, and persistence properties of underlying hardware (e.g., cache hierarchy, NUMA, SSDs, GPUs).

**Illustrative Paper:** BLAS defines cache- and vector-tuned kernels so linear-algebra code exploits hardware efficiently <a href="#user-content-ref-33">[33]</a>.

**Real-World Analogy:** A farmer spaces rows of corn to match the spacing of the harvester’s picking units (hardware layout), allowing the machine to harvest several rows in a single pass.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-op"></a>
<img src="assets/symbols/op.svg" width="36" height="22" alt="Op" align="absmiddle"> **Optimistic Design**

Proceed as if the common case will succeed, skipping coordination, and rely on a (possibly expensive) recovery path only when that assumption proves wrong.

**Illustrative Paper:** Optimistic Concurrency Control runs transactions lock-free, then validates at commit and rolls back only when a conflict is detected <a href="#user-content-ref-26">[26]</a>.

**Real-World Analogy:** A bank makes funds from a deposited check available before the check clears, assuming it will be honored (optimistic execution). If the check bounces, the bank reverses the credit (rollback).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-la"></a>
<img src="assets/symbols/la.svg" width="36" height="22" alt="La" align="absmiddle"> **Learned Approximation**

Replace hand-crafted algorithms with models trained on data, trading bounded inaccuracy for efficiency or flexibility.

**Illustrative Paper:** The perceptron branch predictor learns weights online to forecast branch outcomes, outperforming fixed two-bit counters without enlarging the table <a href="#user-content-ref-24">[24]</a>.

**Real-World Analogy:** A navigation app learns from historical trips to estimate travel time based on the route, day of the week, and departure time, rather than relying on distance and posted speed limits alone.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-dv"></a>
<img src="assets/symbols/dv.svg" width="36" height="22" alt="Dv" align="absmiddle"> **Divide and Conquer**

Split a task into smaller instances of the same task when doing so saves work, shortens the critical path, or keeps each instance within a resource limit. Decide how to combine the answers correctly and when further splitting would cost more than it saves.

**Illustrative Paper:** NOW-Sort assigns each workstation a disjoint range of keys. The workstations sort their records in parallel, and reading the ranges in order yields the complete sorted sequence <a href="#user-content-ref-58">[58]</a>. Lea’s Java fork/join framework lets a task split work recursively, solve small subtasks sequentially, and combine their results <a href="#user-content-ref-61">[61]</a>.

**Real-World Analogy:** Two librarians alphabetize a cart of books by the authors’ last names. One sorts A–M while the other sorts N–Z. If a pile is still too large, they split it again. To finish, they simply put the sorted A–M books before the sorted N–Z books.

**Compare:** Each pile is a smaller version of the same sorting task (**Dv**). Keeping sorting and labeling separate lets the library change how it prints labels without changing how it sorts books ([Mo](#user-content-principle-mo "Modularity")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="group-3-semantics"></a>

## <img src="assets/swatches/semantics.svg" width="14" height="14" alt=""> Group 3: Semantics

<a id="principle-al"></a>
<img src="assets/symbols/al.svg" width="36" height="22" alt="Al" align="absmiddle"> **Abstraction Lifting**

Wrap low-level operations behind a higher-level interface or domain-specific language that expresses intent rather than steps. This enables internal optimization and also allows a single definition to target diverse back-ends.

**Illustrative Paper:** SQL queries declare the result to retrieve; the DBMS chooses access paths, join orders, and physical operators automatically <a href="#user-content-ref-46">[46]</a>.

**Real-World Analogy:** When you take a taxi, you specify your destination (what you want to accomplish) and leave the choice of route and individual turns (how to accomplish it) to the driver.

**Compare:** The passenger specifies a destination without prescribing a route (**Al**) and may suggest a shortcut ([Ah](#user-content-principle-ah "Advisory Hinting")). The driver can change the routing policy without replacing the routing engine ([Pm](#user-content-principle-pm "Policy/Mechanism Separation")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-lu"></a>
<img src="assets/symbols/lu.svg" width="36" height="22" alt="Lu" align="absmiddle"> **Language Homogeneity**

Adopt a single, well-specified intermediate representation (or language) across core components and extensions so semantics align, tools compose, and cross-layer optimisations and reuse happen with minimal effort.

**Illustrative Paper:** LLVM exposes a typed, SSA-based IR that many front ends target and many back ends share, enabling cross-language optimisation and reuse of the same middle-end passes <a href="#user-content-ref-32">[32]</a>.

**Real-World Analogy:** Composers, arrangers, conductors, and musicians use standard musical notation (shared language). Each can read, modify, and build upon another’s work without translating it into a different notation.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-se"></a>
<img src="assets/symbols/se.svg" width="36" height="22" alt="Se" align="absmiddle"> **Semantically Explicit Interfaces**

Specify an interface precisely (covering effect visibility, ordering, durability, etc.) so that users can reason about a call’s true externally observable state without guessing about hidden buffering or replication.

**Illustrative Paper:** SQL isolation levels specify precise anomaly semantics and make visibility guarantees explicit <a href="#user-content-ref-3">[3]</a>.

**Real-World Analogy:** A package tracking page (interface) distinguishes between “Shipping label created” and “Package received by carrier,” making it clear whether the carrier has taken possession of the package.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-fs"></a>
<img src="assets/symbols/fs.svg" width="36" height="22" alt="Fs" align="absmiddle"> **Formal Specification**

Describe system behaviour using mathematical models or logic to support rigorous reasoning, verification, or synthesis. Mechanisms for realizing this principle include temporal logic, state machines, and other formalisms that make system properties analyzable.

**Illustrative Paper:** TLA+ shows how to specify and check systems using logic and set theory to catch design errors before coding <a href="#user-content-ref-29">[29]</a>.

**Real-World Analogy:** Traffic engineers specify the allowed combinations of red, yellow, and green lights and the transitions between them. They can verify that conflicting traffic movements never receive a green light simultaneously.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-ig"></a>
<img src="assets/symbols/ig.svg" width="36" height="22" alt="Ig" align="absmiddle"> **Invariant-Guided Transformation**

Use formally stated invariants to drive safe refactoring, optimisation, or reconfiguration.

**Illustrative Paper:** In compilers, SSA treats "one definition per name" as an IR invariant; passes rewrite code while preserving semantics and then re-establish SSA <a href="#user-content-ref-9">[9]</a>. In query optimisers, relational-algebra equivalences (e.g., selection/projection pushdown) preserve result semantics <a href="#user-content-ref-46">[46]</a>.

**Real-World Analogy:** A bank teller can exchange a $100 bill for smaller denominations in many different combinations, provided the total value remains $100 (invariant).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-iv"></a>
<img src="assets/symbols/iv.svg" width="36" height="22" alt="Iv" align="absmiddle"> **Independent Verifiability**

Give recipients evidence they can use to check a specific claim against inputs or rules they trust, without relying on the producer’s judgment. Weigh the cost of creating, transmitting, and checking the evidence against the cost of repeating the work.

**Illustrative Paper:** In Necula and Lee’s system, a packet filter comes with a proof that it obeys the kernel’s safety policy. The kernel checks the proof before running the filter <a href="#user-content-ref-59">[59]</a>. SFS clients verify blocks from untrusted replicas against the publisher’s signed file system root <a href="#user-content-ref-62">[62]</a>.

**Real-World Analogy:** A friend says there’s a way through a maze and draws the route on a copy. You can follow the same turns on your own copy and check that you reach the exit without crossing a wall. You never have to explore the dead ends.

**Compare:** A rule that permits a move only between adjacent squares with an open passage defines a legal step ([Fs](#user-content-principle-fs "Formal Specification")). The marked route lets you verify that the exit is reachable (**Iv**). A shorter route might still exist.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-qr"></a>
<img src="assets/symbols/qr.svg" width="36" height="22" alt="Qr" align="absmiddle"> **Quality Relaxation**

Allow a specified reduction in output accuracy, fidelity, or completeness to reduce resource use, while preserving other required guarantees.

**Illustrative Paper:** Funkhouser and Séquin select geometric detail and rendering methods for visible objects to fit a target frame time, accepting lower visual fidelity when full-detail rendering would be too expensive <a href="#user-content-ref-52">[52]</a>.

**Real-World Analogy:** A traffic website displays the latest camera image at a lower resolution (reduced fidelity) to save bandwidth. Drivers see current traffic conditions but lose fine details.

**Compare:** The website can reduce the *detail* of the latest image (**Qr**) or limit how often it refreshes a full-resolution image ([Cr](#user-content-principle-cr "Consistency Relaxation")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="group-4-distribution"></a>

## <img src="assets/swatches/distribution.svg" width="14" height="14" alt=""> Group 4: Distribution

<a id="principle-lt"></a>
<img src="assets/symbols/lt.svg" width="36" height="22" alt="Lt" align="absmiddle"> **Location Transparency**

Hide the physical whereabouts of resources so clients interact via uniform names or handles.

**Illustrative Paper:** Programs can call remote procedures as if they were local, masking host location <a href="#user-content-ref-5">[5]</a>.

**Real-World Analogy:** You can call someone using the same mobile number (logical identifier) regardless of which city they are in (physical location). The network locates their phone and routes your call.

**Compare:** A guest can retrieve a car without knowing where the valet parked it (**Lt**), even if the spot never changes. The hotel can also reassign the spot while the guest is away ([Rv](#user-content-principle-rv "Resource Virtualization")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-dc"></a>
<img src="assets/symbols/dc.svg" width="36" height="22" alt="Dc" align="absmiddle"> **Decentralised Control**

Distribute decision-making among many nodes to avoid single points of failure or bottlenecks.

**Illustrative Paper:** Dynamo partitions data via consistent hashing and uses gossip-based membership, avoiding any central coordinator <a href="#user-content-ref-10">[10]</a>.

**Real-World Analogy:** Each store manager in a retail chain decides when and how much inventory to reorder based on local demand, without waiting for approval from headquarters.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-fp"></a>
<img src="assets/symbols/fp.svg" width="36" height="22" alt="Fp" align="absmiddle"> **Function Placement**

Place functionality where the necessary context and resources exist to achieve correctness and efficiency, avoiding redundant work elsewhere.

**Illustrative Paper:** The end-to-end argument shows that functions like reliability checks achieve correctness only at the endpoints <a href="#user-content-ref-44">[44]</a>.

**Real-World Analogy:** A paint store mixes paint on-site, where the customer’s color sample (context) and tinting equipment (resources) are available. Staff can check the match and adjust the shade without involving the factory.

**Compare:** **Fp** explains *where* to mix the paint. [Df](#user-content-principle-df "Deferred Commitment") explains *when* to commit to a particular shade.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-lo"></a>
<img src="assets/symbols/lo.svg" width="36" height="22" alt="Lo" align="absmiddle"> **Locality of Reference**

Place related data and operations close together in time and space to preserve access patterns and minimize separation between computation and state.

**Illustrative Paper:** The working-set model formalises temporal locality to keep hot pages in memory <a href="#user-content-ref-13">[13]</a>.

**Real-World Analogy:** A chef keeps frequently used ingredients within arm’s reach instead of returning them to the pantry after each use (temporal locality). Ingredients often used together are placed next to one another (spatial locality).

**Compare:** A chef keeps frequently used ingredients within reach (**Lo**) and uses past orders to decide which ingredients to keep there ([Wa](#user-content-principle-wa "Workload-Aware Optimisation")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-cz"></a>
<img src="assets/symbols/cz.svg" width="36" height="22" alt="Cz" align="absmiddle"> **Coordination Avoidance**

Design computations and dataflows to reduce the need for distributed coordination by identifying operations that can proceed independently while preserving application-level correctness.

**Illustrative Paper:** CRDTs allow replicas to update independently and merge states deterministically, guaranteeing convergence without runtime coordination <a href="#user-content-ref-49">[49]</a>.

**Real-World Analogy:** A concert organizer assigns each ticket vendor a separate block of seats. Vendors can sell tickets independently without checking with one another or risking double bookings.

**Compare:** Vendors with separate blocks of seats can sell tickets independently (**Cz**). Within a block, a vendor can reserve seats during checkout ([Is](#user-content-principle-is "Isolation for Correctness")) and confirm all the requested seats or none ([At](#user-content-principle-at "Atomic Execution")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="group-5-planning"></a>

## <img src="assets/swatches/planning.svg" width="14" height="14" alt=""> Group 5: Planning

<a id="principle-ep"></a>
<img src="assets/symbols/ep.svg" width="36" height="22" alt="Ep" align="absmiddle"> **Equivalence-based Planning**

Apply algebraic/logic rewrite rules over a common IR that preserve semantic equivalence; defer final choice to later cost/constraint stages.

**Illustrative Paper:** Starburst’s rule-based rewrite system applies relational equivalences (e.g., predicate pushdown) to generate logically equivalent queries <a href="#user-content-ref-41">[41]</a>.

**Real-World Analogy:** To identify students who play both soccer and tennis, a coach can start with either team’s roster and check each name against the other. Both approaches yield the same set of students.

**Compare:** Either lookup order identifies the same students (**Ep**), but starting with the shorter roster requires fewer lookups ([Cm](#user-content-principle-cm "Cost-based Planning")). The school uses the list of students on both teams to avoid scheduling conflicts ([Cp](#user-content-principle-cp "Constraint-based Planning")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-cm"></a>
<img src="assets/symbols/cm.svg" width="36" height="22" alt="Cm" align="absmiddle"> **Cost-based Planning**

When a system must choose among alternative designs, configurations, or execution strategies, use a cost model to guide the search toward low-cost solutions (energy, money, etc.) without needing to enumerate the full space.

**Illustrative Paper:** The Selinger query optimizer selects the lowest-cost plan under a cost model <a href="#user-content-ref-46">[46]</a>.

**Real-World Analogy:** A coach wants to identify students who play both tennis and soccer. Since looking up a name takes the same time in either roster, the coach checks the 20 tennis players against the soccer roster, making 20 lookups instead of 60.

**Compare:** Either lookup order finds the same students ([Ep](#user-content-principle-ep "Equivalence-based Planning")). Starting with the shorter roster reduces the number of lookups from 60 to 20 (**Cm**). The school uses the result to avoid conflicting practice times ([Cp](#user-content-principle-cp "Constraint-based Planning")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-cp"></a>
<img src="assets/symbols/cp.svg" width="36" height="22" alt="Cp" align="absmiddle"> **Constraint-based Planning**

Encode decisions and hard or soft constraints and rely on a solver (ILP/SMT etc.) to find a feasible or optimal assignment.

**Illustrative Paper:** Quincy formulates cluster scheduling as a min-cost flow with locality and fairness constraints and solves it to obtain an assignment <a href="#user-content-ref-23">[23]</a>.

**Real-World Analogy:** Using the two team rosters, the school searches for a combination of soccer and tennis practice times that fits the available field and court hours and avoids scheduling conflicts for students who play both sports (constraints).

**Compare:** The school rules out practice times that conflict for students on both teams (**Cp**). To identify these students, the coach can start with either roster ([Ep](#user-content-principle-ep "Equivalence-based Planning")) and minimize lookups by choosing the shorter one ([Cm](#user-content-principle-cm "Cost-based Planning")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-gd"></a>
<img src="assets/symbols/gd.svg" width="36" height="22" alt="Gd" align="absmiddle"> **Goal-Directed Planning**

Accept a declarative description of the desired end-state and automatically synthesise a concrete sequence of operations to reach it, shielding the user from implementation details.

**Illustrative Paper:** The Cascades query optimizer turns an SQL query (the goal) into an executable plan via rule-based transformation and cost-guided search <a href="#user-content-ref-16">[16]</a>.

**Real-World Analogy:** To serve dinner at 7 p.m. (goal), a chef works backward from serving time to determine when to preheat the oven, start the roast, and prepare the vegetables so that everything is ready together.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-bb"></a>
<img src="assets/symbols/bb.svg" width="36" height="22" alt="Bb" align="absmiddle"> **Black-Box Tuning**

When analytic cost models are not available, search the plan/configuration space by measuring candidates on the target system, iteratively choosing better ones (e.g., heuristic or Bayesian search), and caching the winner.

**Illustrative Paper:** ATLAS empirically times candidate BLAS kernel configurations on the target CPU and fixes the best-performing parameters, without an analytic cost model <a href="#user-content-ref-49">[49]</a>.

**Real-World Analogy:** Without a model to predict signal strength, you try different TV antenna angles (candidate configurations), measure the signal at each angle, and iteratively refine the position before securing the antenna at the best angle found.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-ah"></a>
<img src="assets/symbols/ah.svg" width="36" height="22" alt="Ah" align="absmiddle"> **Advisory Hinting**

Provide non-binding hints that systems may exploit to improve performance, without changing correctness or requiring enforcement.

**Illustrative Paper:** Lampson advocates optional "hints" that help performance but must not affect correctness if ignored <a href="#user-content-ref-31">[31]</a>.

**Real-World Analogy:** A taxi passenger suggests a shortcut (non-binding hint) that may reduce travel time. The driver is free to ignore it without affecting the destination.

**Compare:** The passenger specifies the destination ([Al](#user-content-principle-al "Abstraction Lifting")) and can suggest a shortcut (**Ah**). The driver can change the routing policy without replacing the routing engine ([Pm](#user-content-principle-pm "Policy/Mechanism Separation")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-df"></a>
<img src="assets/symbols/df.svg" width="36" height="22" alt="Df" align="absmiddle"> **Deferred Commitment**

Preserve alternatives and postpone costly-to-revise choices when later information can improve the decision, balancing that benefit against delay and the cost of keeping options open.

**Illustrative Paper:** Graefe and Ward retain alternative query plans and select among them at execution time, when parameter values unavailable during compilation are known <a href="#user-content-ref-56">[56]</a>.

**Real-World Analogy:** At airport security, passengers wait in a single queue and are assigned a screening lane only when they reach the front. Deferring this decision allows them to use the first available lane instead of guessing which lane will move fastest.

**Compare:** The store waits for the customer’s order before committing to a shade (**Df**). Mixing the paint on site allows the customer to check the match ([Fp](#user-content-principle-fp "Function Placement")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-rd"></a>
<img src="assets/symbols/rd.svg" width="36" height="22" alt="Rd" align="absmiddle"> **Reduction**

Translate a task into a different problem with an effective solver. Show how the solver’s result answers the original question. Include the costs of translation and recovery when deciding whether the reduction pays off.

**Illustrative Paper:** Chaitin et al. reduce register allocation to graph coloring. Each color represents a register, and edges connect values that need different registers <a href="#user-content-ref-60">[60]</a>. Quincy reduces cluster scheduling to minimum-cost flow and reads the task assignments from the resulting flow <a href="#user-content-ref-23">[23]</a>.

**Real-World Analogy:** A hardware store clerk needs to count a box of identical bolts. Each bolt weighs exactly 5 grams. The clerk puts an empty tray on a scale, zeros it, and pours in the bolts. The scale reads 600 grams, so the clerk knows there are 600 ÷ 5 = 120 bolts.

**Compare:** Two clerks can count separate piles of bolts and add their totals ([Dv](#user-content-principle-dv "Divide and Conquer")). Using a scale turns counting into weighing (**Rd**). In Quincy, machine capacities constrain the schedule ([Cp](#user-content-principle-cp "Constraint-based Planning")). Encoding those limits as edge capacities lets a flow solver enforce them (**Rd**).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="group-6-operability"></a>

## <img src="assets/swatches/operability.svg" width="14" height="14" alt=""> Group 6: Operability

<a id="principle-ad"></a>
<img src="assets/symbols/ad.svg" width="36" height="22" alt="Ad" align="absmiddle"> **Adaptive Processing**

Monitor runtime conditions and automatically adjust parameters or strategy.

**Illustrative Paper:** Eddies continuously reorder query operators at runtime based on feedback, adapting without stopping execution <a href="#user-content-ref-1">[1]</a>.

**Real-World Analogy:** As queues grow, airport staff redirect passengers from slower screening lanes to faster ones, adjusting how passengers are routed without opening additional lanes.

**Compare:** As queues grow, staff can redirect passengers among the open lanes (**Ad**) or open additional lanes ([Ec](#user-content-principle-ec "Elasticity")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-ec"></a>
<img src="assets/symbols/ec.svg" width="36" height="22" alt="Ec" align="absmiddle"> **Elasticity**

Automatically adjust resource allocation in response to shifting demand and cost goals. Examples include predictive autoscaling and load shaping.

**Illustrative Paper:** Chase et al. dynamically provision servers based on load and utility, exemplifying elastic resource management <a href="#user-content-ref-7">[7]</a>.

**Real-World Analogy:** Airports open additional screening lanes as passenger queues grow and close them as demand subsides, adjusting the capacity allocated to screening.

**Compare:** Staff adjust screening capacity by opening or closing lanes (**Ec**). They can also respond to uneven queues by redirecting passengers among existing lanes ([Ad](#user-content-principle-ad "Adaptive Processing")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-wa"></a>
<img src="assets/symbols/wa.svg" width="36" height="22" alt="Wa" align="absmiddle"> **Workload-Aware Optimisation**

Continuously observe workload shape (skew, locality, access frequency, etc.), and adapt data layouts, algorithm choices, or resource allocations to match current patterns.

**Illustrative Paper:** Database "cracking" incrementally reorganises column data based on query predicates, adapting the data layout continuously to the observed workload <a href="#user-content-ref-22">[22]</a>.

**Real-World Analogy:** An airline tracks which connections passengers make most frequently (workload patterns). It assigns nearby gates to the corresponding flights to reduce walking distances.

**Compare:** The airline uses booking patterns to decide which flights to group together (**Wa**). Assigning those flights to nearby gates shortens the walk between them ([Lo](#user-content-principle-lo "Locality of Reference")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-au"></a>
<img src="assets/symbols/au.svg" width="36" height="22" alt="Au" align="absmiddle"> **Automation and Autonomy**

Let the system perform routine or reactive tasks without human intervention, often by learning from traces or user-provided examples.

**Illustrative Paper:** AutoAdmin automatically recommends indexes/materialized views from workload traces <a href="#user-content-ref-8">[8]</a>. Programming-by-example systems automate tasks by generalizing from a few user-provided examples <a href="#user-content-ref-35">[35]</a>.

**Real-World Analogy:** A robotic vacuum maps the rooms in a house, cleans them on a schedule, and returns to its charging station without human intervention.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-ho"></a>
<img src="assets/symbols/ho.svg" width="36" height="22" alt="Ho" align="absmiddle"> **Human Observability**

Expose internal state of the system, like metrics, traces, plans, to make the system intentionally transparent; that transparency improves observability, debugging, introspection, and control.

**Illustrative Paper:** Paxson’s end-to-end Internet packet dynamics analysis demonstrates how rich measurement and tracing enable informed debugging and tuning <a href="#user-content-ref-39">[39]</a>.

**Real-World Analogy:** A car’s dashboard displays the air pressure in each tire (internal state), allowing the driver to identify which tire is losing air without inspecting all four manually.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-ev"></a>
<img src="assets/symbols/ev.svg" width="36" height="22" alt="Ev" align="absmiddle"> **Evolvability**

Allow internal changes with minimal downtime or rewriting while preserving external contracts and observable behaviour for existing clients.

**Illustrative Paper:** Parnas presents how a modular design makes system easier to extend without disruptive rewrites <a href="#user-content-ref-38">[38]</a>.

**Real-World Analogy:** A city replaces aging water mains (internal changes) one street at a time, using temporary pipes to maintain service (minimal downtime). Residents continue using the same taps without modifying their household plumbing (preserving external contracts).

**Compare:** The city can replace each section of a water main independently ([Mo](#user-content-principle-mo "Modularity")). Temporary pipes allow it to upgrade the network without interrupting service or requiring residents to change their plumbing (**Ev**).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="group-7-reliability"></a>

## <img src="assets/swatches/reliability.svg" width="14" height="14" alt=""> Group 7: Reliability

<a id="principle-ft"></a>
<img src="assets/symbols/ft.svg" width="36" height="22" alt="Ft" align="absmiddle"> **Fault Tolerance**

Design the system to continue operating, perhaps in degraded form, despite component failures.

**Illustrative Paper:** Gray’s analysis of why computers stop shows that replication and automatic restart let services keep running through hardware and software faults <a href="#user-content-ref-17">[17]</a>.

**Real-World Analogy:** A hospital’s backup generator takes over when the main power supply fails, keeping essential equipment running.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-is"></a>
<img src="assets/symbols/is.svg" width="36" height="22" alt="Is" align="absmiddle"> **Isolation for Correctness**

Prevent unintended interference among components so local reasoning remains valid.

**Illustrative Paper:** Two-phase row-level locking stops one transaction from reading or overwriting another’s uncommitted data, preserving isolation guarantees <a href="#user-content-ref-18">[18]</a>.

**Real-World Analogy:** A concert ticketing service temporarily reserves your selected seats while you complete payment (isolation). Other customers can purchase different seats but cannot book yours, preventing double bookings.

**Compare:** A temporary hold prevents another buyer from booking the same seats (**Is**). The vendor confirms the entire order or none of it ([At](#user-content-principle-at "Atomic Execution")) and can sell from its own block without consulting other vendors ([Cz](#user-content-principle-cz "Coordination Avoidance")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-at"></a>
<img src="assets/symbols/at.svg" width="36" height="22" alt="At" align="absmiddle"> **Atomic Execution**

Group multiple operations so they appear indivisible, either all take effect or none do.

**Illustrative Paper:** With Transactional Memory, memory operations inside a transaction speculatively execute, then commit atomically; if any conflict or fault occurs, the entire block aborts and leaves no partial state <a href="#user-content-ref-20">[20]</a>.

**Real-World Analogy:** You place a single order for four concert tickets. The ticketing service either books all four seats and charges you accordingly or releases all four seats and charges you nothing (all-or-nothing execution).

**Compare:** A temporary hold during checkout ([Is](#user-content-principle-is "Isolation for Correctness")) prevents another buyer from booking the same seats. The vendor confirms all four tickets or none (**At**). Vendors with separate blocks can sell tickets independently ([Cz](#user-content-principle-cz "Coordination Avoidance")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-cr"></a>
<img src="assets/symbols/cr.svg" width="36" height="22" alt="Cr" align="absmiddle"> **Consistency Relaxation**

Deliberately relax strong consistency or ordering constraints, but only within documented bounds, to improve performance, availability, or concurrency.

**Illustrative Paper:** Bayou lets mobile clients update replicas while disconnected, guaranteeing eventual convergence when replicas reconnect, trading strict consistency for offline availability <a href="#user-content-ref-40">[40]</a>.

**Real-World Analogy:** A traffic camera continuously captures new images, but the website refreshes its stored copy only every 30 seconds to reduce requests to the camera. Drivers see a full-resolution image that may be up to 30 seconds old (bounded staleness).

**Compare:** The website can serve an older image at full resolution (**Cr**) or the latest image at lower resolution ([Qr](#user-content-principle-qr "Quality Relaxation")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-fa"></a>
<img src="assets/symbols/fa.svg" width="36" height="22" alt="Fa" align="absmiddle"> **Fair Resource Allocation**

Allocate shared resources according to explicit service entitlements, ensuring eligible participants make progress under stated operating assumptions.

**Illustrative Paper:** Demers, Keshav, and Shenker use fair queueing to distribute link bandwidth among competing flows and protect their service from excessively aggressive senders <a href="#user-content-ref-55">[55]</a>.

**Real-World Analogy:** A tennis club assigns courts to groups in the order they joined the waiting list. Each group gets one hour of play (service entitlement) and must rejoin the end of the list for another turn.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-sm"></a>
<img src="assets/symbols/sm.svg" width="36" height="22" alt="Sm" align="absmiddle"> **Safety Margin**

Leave enough room between normal operation and a limit to absorb plausible variation during the time it takes to detect and respond to a change <a href="#user-content-ref-57">[57]</a>.

**Illustrative Paper:** Random Early Detection (RED) signals congestion as the average queue grows, before the buffer fills. Keeping the average queue short leaves space for packets that arrive in bursts while senders adjust their rates <a href="#user-content-ref-14">[14]</a>.

**Real-World Analogy:** A driver leaves extra distance behind the car ahead (safety margin) to allow time to react and brake if it stops suddenly.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="group-8-security"></a>

## <img src="assets/swatches/security.svg" width="14" height="14" alt=""> Group 8: Security

<a id="principle-sy"></a>
<img src="assets/symbols/sy.svg" width="36" height="22" alt="Sy" align="absmiddle"> **Security via Isolation**

Enforce strong boundaries so faults or hostile code cannot affect other components.

**Illustrative Paper:** A correct virtual machine monitor presents each guest with a complete, isolated machine and intercepts privileged operations, preventing one guest from compromising others or the host <a href="#user-content-ref-42">[42]</a>.

**Real-World Analogy:** A bank provides each customer with a separately locked safe deposit box. Even if someone breaks into one box, the contents of the other boxes remain protected.

**Compare:** Separate locks protect the other boxes if one lock fails (**Sy**). The bank limits each customer’s access to their own box ([Lp](#user-content-principle-lp "Least Privilege")). It checks each visitor’s authorization and records the visit ([Ac](#user-content-principle-ac "Access Control and Auditing")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-ac"></a>
<img src="assets/symbols/ac.svg" width="36" height="22" alt="Ac" align="absmiddle"> **Access Control and Auditing**

Define permissions and log every access for accountability.

**Illustrative Paper:** Lampson’s taxonomy of access-control lists, capabilities, and audit trails underpins modern security mechanisms <a href="#user-content-ref-30">[30]</a>.

**Real-World Analogy:** A bank checks that you’re authorized to open a particular safe deposit box (access control) and records your name, the box number, and the time of each visit (auditing).

**Compare:** The bank verifies each visitor’s authorization and records the visit (**Ac**). A customer’s key opens only the assigned box ([Lp](#user-content-principle-lp "Least Privilege")). If one lock fails, the other boxes remain secure ([Sy](#user-content-principle-sy "Security via Isolation")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-lp"></a>
<img src="assets/symbols/lp.svg" width="36" height="22" alt="Lp" align="absmiddle"> **Least Privilege**

Grant only minimal authority needed for a task, shrinking the blast radius.

**Illustrative Paper:** The post-mortem on the 1988 Internet Worm shows how excess privilege let the worm spread and spurred widespread adoption of least-privilege daemons <a href="#user-content-ref-37">[37]</a>.

**Real-World Analogy:** A hotel gives each guest a key card that opens their assigned room but not other guests’ rooms or staff offices.

**Compare:** A guest’s key opens only the assigned room (**Lp**). The lock can check the key and record each entry ([Ac](#user-content-principle-ac "Access Control and Auditing")). Breaking one lock does not give access to other rooms ([Sy](#user-content-principle-sy "Security via Isolation")).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-tq"></a>
<img src="assets/symbols/tq.svg" width="36" height="22" alt="Tq" align="absmiddle"> **Trust via Quorum**

Rely on agreement from multiple, independent participants rather than a single authority.

**Illustrative Paper:** Paxos algorithm replicates state across a majority quorum so the service stays correct even if minority nodes crash or act maliciously <a href="#user-content-ref-28">[28]</a>.

**Real-World Analogy:** A nonprofit requires any two of its three authorized officers to approve a large payment (quorum). No single officer can authorize the payment, and operations can continue if one officer is unavailable.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-cf"></a>
<img src="assets/symbols/cf.svg" width="36" height="22" alt="Cf" align="absmiddle"> **Conservative Defaults**

Ship with restrictive, safe settings; let experts opt-in to riskier, faster modes.

**Illustrative Paper:** With a "default no-access" policy, every protection mechanism should allow access only when explicitly granted <a href="#user-content-ref-45">[45]</a>.

**Real-World Analogy:** A shower’s temperature dial stops at 38°C by default (safe setting). To select a higher temperature, you must deliberately press a safety button while turning the dial (explicit opt-in).

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-sa"></a>
<img src="assets/symbols/sa.svg" width="36" height="22" alt="Sa" align="absmiddle"> **Safety by Construction**

Structure code or data so entire classes of errors become impossible rather than merely detected.

**Illustrative Paper:** Rust’s ownership and borrow checker prevent data races and dangling pointers at compile time <a href="#user-content-ref-36">[36]</a>.

**Real-World Analogy:** A window envelope displays the recipient’s address printed on the letter itself, making it impossible for the address on the envelope to differ from the one on the letter.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-un"></a>
<img src="assets/symbols/un.svg" width="36" height="22" alt="Un" align="absmiddle"> **Adversarial Unpredictability**

Make an attacker's model of the system unreliable, so the same exploit cannot be planned or repeated with confidence.

**Illustrative Paper:** Address obfuscation randomises the locations of code and data objects, making memory-error exploits less reliable <a href="#user-content-ref-4">[4]</a>.

**Real-World Analogy:** Security guards vary their patrol routes and schedules so that an intruder cannot reliably predict when a particular entrance will be unattended.

<sub><a href="#user-content-principle-table">back to table</a></sub>

<a id="principle-ls"></a>
<img src="assets/symbols/ls.svg" width="36" height="22" alt="Ls" align="absmiddle"> **Leakage Shaping**

Design observable behaviour so it reveals less about sensitive state.

**Illustrative Paper:** Oblivious RAM transforms memory accesses so that, apart from its length, the observed access pattern is independent of the program's secret input <a href="#user-content-ref-15">[15]</a>.

**Real-World Analogy:** A university sends all applicants an email with the same subject line and message (observable behavior), directing them to a private admissions portal. Someone who sees the email cannot infer whether the applicant was admitted (sensitive state).

<sub><a href="#user-content-principle-table">back to table</a></sub>

## 4. CASE STUDY

Consider a query that lists course enrollments for students in Georgia Tech’s School of Computer Science (SCS). The query joins `Students` and `Enrollments` on `student_id` and filters on `Students.school = 'SCS'`. The optimizer must decide when to apply this predicate and how to implement the join.

**Specifying the Query**

- <a href="#user-content-principle-al"><img src="assets/symbols/al.svg" width="36" height="22" alt="Al" align="absmiddle"> <strong>Abstraction Lifting</strong></a>: The logical join pairs each student with the corresponding enrollment records without prescribing a join algorithm.
- <a href="#user-content-principle-se"><img src="assets/symbols/se.svg" width="36" height="22" alt="Se" align="absmiddle"> <strong>Semantically Explicit Interfaces</strong></a>: SQL defines how the predicate treats missing values. If `school` is `NULL`, the comparison evaluates to `UNKNOWN` and the query excludes the tuple.

**Rewriting the Query**

- <a href="#user-content-principle-ep"><img src="assets/symbols/ep.svg" width="36" height="22" alt="Ep" align="absmiddle"> <strong>Equivalence-based Planning</strong></a>: Since the predicate refers only to `Students`, we can apply it before or after the inner join and obtain the same result.
- <a href="#user-content-principle-wv"><img src="assets/symbols/wv.svg" width="36" height="22" alt="Wv" align="absmiddle"> <strong>Result-Preserving Work Avoidance</strong></a>: Applying the predicate first avoids joining students in other schools with their enrollment records.

**Estimating Selectivity**

The choice of join algorithm depends in part on how many students satisfy the predicate.

- <a href="#user-content-principle-pd"><img src="assets/symbols/pd.svg" width="36" height="22" alt="Pd" align="absmiddle"> <strong>Probabilistic Design</strong></a>: From a random sample of `Students`, the optimizer can estimate the fraction of students in SCS and compute a confidence interval.
- <a href="#user-content-principle-la"><img src="assets/symbols/la.svg" width="36" height="22" alt="La" align="absmiddle"> <strong>Learned Approximation</strong></a>: Alternatively, the optimizer can estimate this fraction using a model trained on past queries and their observed selectivities.

**Choosing a Join Algorithm**

- <a href="#user-content-principle-rw"><img src="assets/symbols/rw.svg" width="36" height="22" alt="Rw" align="absmiddle"> <strong>Reuse of Prior Work</strong></a>: An index nested-loop join uses an existing index on `Enrollments.student_id` to locate each qualifying student’s enrollment records.
- <a href="#user-content-principle-cm"><img src="assets/symbols/cm.svg" width="36" height="22" alt="Cm" align="absmiddle"> <strong>Cost-based Planning</strong></a>: The optimizer chooses the plan with the lower estimated cost. If few students qualify, probing the index for each student may cost less than scanning `Enrollments` for a hash join.
- <a href="#user-content-principle-pm"><img src="assets/symbols/pm.svg" width="36" height="22" alt="Pm" align="absmiddle"> <strong>Policy/Mechanism Separation</strong></a>: The query execution engine implements both index nested-loop and hash joins. We can change how the query optimizer chooses between them without modifying the execution engine.
- <a href="#user-content-principle-ah"><img src="assets/symbols/ah.svg" width="36" height="22" alt="Ah" align="absmiddle"> <strong>Advisory Hinting</strong></a>: A user can suggest an index nested-loop join while leaving the optimizer free to choose a hash join.

**Executing the Plan**

- <a href="#user-content-principle-ad"><img src="assets/symbols/ad.svg" width="36" height="22" alt="Ad" align="absmiddle"> <strong>Adaptive Processing</strong></a>: Suppose the optimizer chooses an index nested-loop join. If many more students qualify than estimated, the query execution engine can switch to a hash join before probing the index.
- <a href="#user-content-principle-dv"><img src="assets/symbols/dv.svg" width="36" height="22" alt="Dv" align="absmiddle"> <strong>Divide and Conquer</strong></a> — Partition both inputs with the same hash function on `student_id`. Every match falls within one pair of partitions. The engine can join those pairs independently and concatenate the results. A very frequent ID can leave one partition too large even after another split.
- <a href="#user-content-principle-ha"><img src="assets/symbols/ha.svg" width="36" height="22" alt="Ha" align="absmiddle"> <strong>Hardware-Aware Design</strong></a>: For a hash join, the query execution engine can partition both inputs on `student_id` to keep the hash table for each partition small enough to fit in the processor cache.

## 5. LIMITATIONS

Any attempt to organise a field as broad as computer systems involves trade-offs. This table is not a checklist or a universal theory; it is a shared vocabulary that highlights recurring principles and encourages structural reflection. That said, there are several limitations:

- **Orthogonality**: Principles can overlap, reinforce, or partially conflict; design is about balancing such tensions.
- **Subjectivity and granularity**: Deriving and mapping principles involves judgement; boundaries are fuzzy and different readers may tag the same system differently or interpret the same principle differently.
- **Not a formal taxonomy**: This is not a complete or minimal set of design principles. There is no attempt to derive the principles from a minimal core.

Ultimately, this table is a means to help students see recurring design principles more clearly, to assist system designers in communicating tradeoffs more precisely, and to help researchers recognize where their ideas fit into the broader landscape of system design.

## 6. CONCLUSION

Systems papers are often organized by research area. However, many of the design principles underlying these papers recur across areas, sometimes through very different mechanisms. We have curated a preliminary periodic table of such principles from over 100 influential systems papers. We hope that the table helps students recognize these connections and encourages researchers to explore how design principles from one area might inform the design of systems in another.

## REFERENCES

<a id="ref-1"></a>

[1] Ron Avnur and Joseph M. Hellerstein. *Eddies: Continuously Adaptive Query Processing*. In SIGMOD, 2000.

<sub>back to: <a href="#user-content-principle-ad">Ad</a></sub>

<a id="ref-2"></a>

[2] Rudolf Bayer and Edward McCreight. *Organization and Maintenance of Large Ordered Indexes*. Acta Informatica, 1972.

<sub>back to: <a href="#user-content-principle-rw">Rw</a></sub>

<a id="ref-3"></a>

[3] Hal Berenson, Philip A. Bernstein, Jim Gray, Jim Melton, Elizabeth J. O’Neil, and Patrick E. O’Neil. *A Critique of ANSI SQL Isolation Levels*. In SIGMOD, 1995.

<sub>back to: <a href="#user-content-principle-se">Se</a></sub>

<a id="ref-4"></a>

[4] Sandeep Bhatkar, Daniel C. DuVarney, and R. Sekar. *Address Obfuscation: An Efficient Approach to Combat a Broad Range of Memory Error Exploits*. In USENIX Security, 2003.

<sub>back to: <a href="#user-content-principle-un">Un</a></sub>

<a id="ref-5"></a>

[5] Andrew D. Birrell and Bruce J. Nelson. *Implementing Remote Procedure Calls*. ACM TOCS, 1984.

<sub>back to: <a href="#user-content-principle-lt">Lt</a></sub>

<a id="ref-6"></a>

[6] Craig Chambers and David Ungar. *Customization: Optimizing Compiler Technology for SELF*. In PLDI, 1989.

<sub>back to: <a href="#user-content-principle-cc">Cc</a></sub>

<a id="ref-7"></a>

[7] Jeffrey S. Chase et al. *Managing Energy and Server Resources in Hosting Centers*. In SOSP, 2001.

<sub>back to: <a href="#user-content-principle-ec">Ec</a></sub>

<a id="ref-8"></a>

[8] Surajit Chaudhuri and Vivek R. Narasayya. *An Efficient, Cost-Driven Index Selection Tool for Microsoft SQL Server*. In VLDB, 1997.

<sub>back to: <a href="#user-content-principle-au">Au</a></sub>

<a id="ref-9"></a>

[9] Ron Cytron et al. *Efficiently Computing Static Single Assignment Form and the Control Dependence Graph*. ACM TOPLAS, 1991.

<sub>back to: <a href="#user-content-principle-ig">Ig</a></sub>

<a id="ref-10"></a>

[10] Giuseppe DeCandia et al. *Dynamo: Amazon’s Highly Available Key-Value Store*. In SOSP, 2007.

<sub>back to: <a href="#user-content-principle-dc">Dc</a></sub>

<a id="ref-11"></a>

[11] Jeff Dean and Luiz André Barroso. *The Tail at Scale*. Communications of the ACM, 2013.

<sub>back to: <a href="#user-content-principle-bo">Bo</a></sub>

<a id="ref-12"></a>

[12] Jeffrey Dean and Sanjay Ghemawat. *[MapReduce: Simplified Data Processing on Large Clusters](https://www.usenix.org/legacy/events/osdi04/tech/full_papers/dean/dean_html/)*. In OSDI, 2004.

<sub>back to: <a href="#user-content-principle-sc">Sc</a>, <a href="#user-content-principle-sr">Sr</a></sub>

<a id="ref-13"></a>

[13] Peter J. Denning. *The Working Set Model for Program Behavior*. Communications of the ACM, 1968.

<sub>back to: <a href="#user-content-principle-lo">Lo</a></sub>

<a id="ref-14"></a>

[14] Sally Floyd and Van Jacobson. *[Random Early Detection Gateways for Congestion Avoidance](https://www.icir.org/floyd/papers/early.pdf)*. IEEE/ACM Transactions on Networking, 1(4), pp. 397–413, 1993.

<sub>back to: <a href="#user-content-principle-pd">Pd</a>, <a href="#user-content-principle-sm">Sm</a></sub>

<a id="ref-15"></a>

[15] Oded Goldreich and Rafail Ostrovsky. *Software Protection and Simulation on Oblivious RAMs*. Journal of the ACM, 1996.

<sub>back to: <a href="#user-content-principle-ls">Ls</a></sub>

<a id="ref-16"></a>

[16] Goetz Graefe. *The Cascades Framework for Query Optimisation*. HPL Technical Report HPL-95-18, 1995.

<sub>back to: <a href="#user-content-principle-gd">Gd</a></sub>

<a id="ref-17"></a>

[17] Jim Gray. *Why Do Computers Stop and What Can Be Done About It?* Tandem Technical Report, 1986.

<sub>back to: <a href="#user-content-principle-ft">Ft</a></sub>

<a id="ref-18"></a>

[18] Jim Gray and Andreas Reuter. *Transaction Processing: Concepts and Techniques*. Morgan Kaufmann, 1993.

<sub>back to: <a href="#user-content-principle-is">Is</a></sub>

<a id="ref-19"></a>

[19] J. N. Gray et al. *Granularity of Locks in a Shared Data Base*. In VLDB, 1975.

<sub>back to: <a href="#user-content-1-introduction">Introduction</a></sub>

<a id="ref-20"></a>

[20] Maurice Herlihy and J. Eliot B. Moss. *Transactional Memory: Architectural Support for Lock-Free Data Structures*. In ISCA, 1993.

<sub>back to: <a href="#user-content-principle-at">At</a></sub>

<a id="ref-21"></a>

[21] John Hughes. *Why Functional Programming Matters*. In *Research Topics in Functional Programming*, Addison-Wesley, 1990.

<sub>back to: <a href="#user-content-principle-wv">Wv</a></sub>

<a id="ref-22"></a>

[22] Stratos Idreos et al. *Database Cracking*. In CIDR, 2007.

<sub>back to: <a href="#user-content-principle-wa">Wa</a></sub>

<a id="ref-23"></a>

[23] Michael Isard et al. *[Quincy: Fair Scheduling for Distributed Computing Clusters](https://www.microsoft.com/en-us/research/wp-content/uploads/2009/10/isard-sosp09.pdf#page=7)*. In SOSP, 2009. See Section 4.2 and Figure 4.

<sub>back to: <a href="#user-content-principle-cp">Cp</a>, <a href="#user-content-principle-rd">Rd</a></sub>

<a id="ref-24"></a>

[24] Daniel A. Jiménez and Calvin Lin. *Dynamic Branch Prediction with Perceptrons*. In HPCA, 2001.

<sub>back to: <a href="#user-content-principle-la">La</a></sub>

<a id="ref-25"></a>

[25] Donald E. Knuth. *Structured Programming with go to Statements*. ACM Computing Surveys, 1974.

<sub>back to: <a href="#user-content-principle-si">Si</a></sub>

<a id="ref-26"></a>

[26] H. T. Kung and John T. Robinson. *On Optimistic Methods for Concurrency Control*. ACM TODS, 1981.

<sub>back to: <a href="#user-content-principle-op">Op</a></sub>

<a id="ref-27"></a>

[27] Leslie Lamport. *The Part-Time Parliament*. ACM TOCS, 1998.

<sub>back to: <a href="#user-content-1-introduction">Introduction</a></sub>

<a id="ref-28"></a>

[28] Leslie Lamport. *The Part-Time Parliament*. ACM TOCS, 1998.

<sub>back to: <a href="#user-content-principle-tq">Tq</a></sub>

<a id="ref-29"></a>

[29] Leslie Lamport. *Specifying Systems: The TLA+ Language and Tools for Hardware and Software Engineers*. Addison-Wesley, 2002.

<sub>back to: <a href="#user-content-principle-fs">Fs</a></sub>

<a id="ref-30"></a>

[30] Butler W. Lampson. *Protection*. ACM Operating Systems Review, 1974.

<sub>back to: <a href="#user-content-principle-ac">Ac</a></sub>

<a id="ref-31"></a>

[31] Butler W. Lampson. *Hints for Computer System Design*. ACM Operating Systems Review, 1983.

<sub>back to: <a href="#user-content-principle-ah">Ah</a></sub>

<a id="ref-32"></a>

[32] Chris Lattner and Vikram Adve. *LLVM: A Compilation Framework for Lifelong Program Analysis & Transformation*. In CGO, 2004.

<sub>back to: <a href="#user-content-principle-lu">Lu</a></sub>

<a id="ref-33"></a>

[33] C. L. Lawson et al. *Basic Linear Algebra Subprograms for Fortran Usage*. ACM TOMS, 1979.

<sub>back to: <a href="#user-content-principle-ha">Ha</a></sub>

<a id="ref-34"></a>

[34] R. Levin et al. *Policy/Mechanism Separation in Hydra*. In SOSP, 1975.

<sub>back to: <a href="#user-content-principle-pm">Pm</a></sub>

<a id="ref-35"></a>

[35] Henry Lieberman. *Your Wish is My Command: Programming by Example*. Morgan Kaufmann, 2001.

<sub>back to: <a href="#user-content-principle-au">Au</a></sub>

<a id="ref-36"></a>

[36] Nicholas D. Matsakis and Felix Klock. *The Rust Language*. In ACM SIGAda, 2014.

<sub>back to: <a href="#user-content-principle-sa">Sa</a></sub>

<a id="ref-37"></a>

[37] Robert T. Morris. *A Tour of the Worm*. USENIX, 1989.

<sub>back to: <a href="#user-content-principle-lp">Lp</a></sub>

<a id="ref-38"></a>

[38] David L. Parnas. *Designing Software for Ease of Extension and Contraction*. IEEE TSE, 1979.

<sub>back to: <a href="#user-content-principle-ev">Ev</a></sub>

<a id="ref-39"></a>

[39] Vern Paxson. *End-to-End Internet Packet Dynamics*. IEEE/ACM TON, 1999.

<sub>back to: <a href="#user-content-principle-ho">Ho</a></sub>

<a id="ref-40"></a>

[40] K. Petersen et al. *Flexible Update Propagation for Weakly Consistent Replication*. In SOSP, 1997.

<sub>back to: <a href="#user-content-principle-cr">Cr</a></sub>

<a id="ref-41"></a>

[41] Hamid Pirahesh et al. *Extensible/Rule-Based Query Rewrite Optimization in Starburst*. In SIGMOD, 1992.

<sub>back to: <a href="#user-content-principle-ep">Ep</a></sub>

<a id="ref-42"></a>

[42] Gerald J. Popek and Robert P. Goldberg. *[Formal Requirements for Virtualizable Third Generation Architectures](https://doi.org/10.1145/361011.361073)*. Communications of the ACM, 17(7): 412–421, 1974.

<sub>back to: <a href="#user-content-principle-sy">Sy</a> · <a href="#user-content-principle-rv">Rv</a></sub>

<a id="ref-43"></a>

[43] Dennis M. Ritchie and Ken Thompson. *The UNIX Time-Sharing System*. Communications of the ACM, 1974.

<sub>back to: <a href="#user-content-principle-co">Co</a> · <a href="#user-content-principle-ex">Ex</a></sub>

<a id="ref-44"></a>

[44] J. H. Saltzer et al. *End-to-End Arguments in System Design*. ACM TOCS, 1984.

<sub>back to: <a href="#user-content-principle-fp">Fp</a></sub>

<a id="ref-45"></a>

[45] Jerome H. Saltzer and Michael D. Schroeder. *The Protection of Information in Computer Systems*. Proc. IEEE, 1975.

<sub>back to: <a href="#user-content-principle-cf">Cf</a></sub>

<a id="ref-46"></a>

[46] Patricia G. Selinger et al. *Access Path Selection in a Relational Database Management System*. In SIGMOD, 1979.

<sub>back to: <a href="#user-content-principle-al">Al</a> · <a href="#user-content-principle-ig">Ig</a> · <a href="#user-content-principle-cm">Cm</a></sub>

<a id="ref-47"></a>

[47] Alexander A. Stepanov and Meng Lee. *The Standard Template Library*. HP Laboratories Technical Report, 1994.

<sub>back to: <a href="#user-content-principle-gr">Gr</a></sub>

<a id="ref-48"></a>

[48] Michael Stonebraker and Lawrence A. Rowe. *The Design of POSTGRES*. In SIGMOD, 1986.

<sub>back to: <a href="#user-content-principle-gr">Gr</a></sub>

<a id="ref-49"></a>

[49] R. Clint Whaley and Jack J. Dongarra. *Automatically Tuned Linear Algebra Software*. In SC, 1998.

<sub>back to: <a href="#user-content-principle-cz">Cz</a> · <a href="#user-content-principle-bb">Bb</a></sub>

<a id="ref-50"></a>

[50] Hubert Zimmermann. *OSI Reference Model – The ISO Model of Architecture for Open Systems Interconnection*. IEEE Transactions on Communications, 1980.

<sub>back to: <a href="#user-content-principle-mo">Mo</a></sub>

<a id="ref-51"></a>

[51] Michael N. Nelson, Brent B. Welch, and John K. Ousterhout. *[Caching in the Sprite Network File System](https://doi.org/10.1145/35037.42183)*. ACM TOCS, 6(1): 134–154, 1988.

<sub>back to: <a href="#user-content-principle-rw">Rw</a></sub>

<a id="ref-52"></a>

[52] Thomas A. Funkhouser and Carlo H. Séquin. *[Adaptive Display Algorithm for Interactive Frame Rates During Visualization of Complex Virtual Environments](https://www.cs.princeton.edu/~funk/sig93.pdf)*. In SIGGRAPH, pp. 247–254, 1993.

<sub>back to: <a href="#user-content-principle-qr">Qr</a></sub>

<a id="ref-53"></a>

[53] Jim Gray and Franco Putzolu. *[The 5 Minute Rule for Trading Memory for Disc Accesses and the 10 Byte Rule for Trading Memory for CPU Time](https://pages.cs.wisc.edu/~yxy/cs764-f20/papers/5-minute-rule.pdf)*. In SIGMOD, pp. 395–398, 1987.

<sub>back to: <a href="#user-content-principle-rs">Rs</a></sub>

<a id="ref-54"></a>

[54] David J. DeWitt et al. *[Implementation Techniques for Main Memory Database Systems](https://www.eecs.northwestern.edu/~peters/references/ImplementTech84.pdf)*. In SIGMOD, pp. 1–8, 1984.

<sub>back to: <a href="#user-content-principle-oa">Oa</a></sub>

<a id="ref-55"></a>

[55] Alan Demers, Srinivasan Keshav, and Scott Shenker. *[Analysis and Simulation of a Fair Queueing Algorithm](https://doi.org/10.1145/75246.75248)*. In SIGCOMM, pp. 1–12, 1989.

<sub>back to: <a href="#user-content-principle-fa">Fa</a></sub>

<a id="ref-56"></a>

[56] Goetz Graefe and Karen Ward. *[Dynamic Query Evaluation Plans](https://sigmodrecord.org/publications/sigmodRecord/8906/pdfs/66926.66960.pdf)*. In SIGMOD, pp. 358–366, 1989.

<sub>back to: <a href="#user-content-principle-df">Df</a></sub>

<a id="ref-57"></a>

[57] Jerome H. Saltzer and M. Frans Kaashoek. *[Principles of Computer System Design: An Introduction](https://ocw.mit.edu/courses/res-6-004-principles-of-computer-system-design-an-introduction-spring-2009/1b2e625d8a338f59898c6357a9950414_part_ii_front_open_5_0.pdf#page=29)*. Part II, “Computer System Design Principles,” pp. xxix–xxx, 2009. See “Avoid excessive generality” and “Safety margin principle.”

<sub>back to: <a href="#user-content-principle-sr">Sr</a>, <a href="#user-content-principle-sm">Sm</a></sub>

<a id="ref-58"></a>

[58] Andrea C. Arpaci-Dusseau et al. *[High-Performance Sorting on Networks of Workstations](https://people.eecs.berkeley.edu/~culler/papers/p243-arpaci-dusseau.pdf#page=6)*. In SIGMOD, pp. 243–254, 1997.

<sub>back to: <a href="#user-content-principle-dv">Dv</a></sub>

<a id="ref-59"></a>

[59] George C. Necula and Peter Lee. *[Safe Kernel Extensions Without Run-Time Checking](https://static.usenix.org/publications/library/proceedings/osdi96/full_papers/necula/html/osdi.html)*. In OSDI, 1996.

<sub>back to: <a href="#user-content-principle-iv">Iv</a></sub>

<a id="ref-60"></a>

[60] Gregory J. Chaitin et al. *[Register Allocation via Coloring](https://research.ibm.com/publications/register-allocation-via-coloring)*. Computer Languages 6(1), 1981.

<sub>back to: <a href="#user-content-principle-rd">Rd</a></sub>

<a id="ref-61"></a>

[61] Doug Lea. *[A Java Fork/Join Framework](https://gee.cs.oswego.edu/dl/papers/fj.pdf)*. In Java Grande, pp. 36–43, 2000.

<sub>back to: <a href="#user-content-principle-dv">Dv</a></sub>

<a id="ref-62"></a>

[62] Kevin Fu, M. Frans Kaashoek, and David Mazières. *[Fast and Secure Distributed Read-Only File System](https://www.usenix.org/legacy/events/osdi2000/full_papers/fu/fu_html/)*. In OSDI, pp. 181–196, 2000.

<sub>back to: <a href="#user-content-principle-iv">Iv</a></sub>

## HOW TO CITE

If you find this analysis useful, please cite it as:

```
@misc{arulraj2025periodictablecomputerdesign,
      title={Towards a Periodic Table of Computer System Design Principles}, 
      author={Joy Arulraj},
      year={2025},
      eprint={2507.22098},
      archivePrefix={arXiv},
      primaryClass={cs.OH},
      url={https://arxiv.org/abs/2507.22098}, 
}
```
or

> Joy Arulraj. *Towards a Periodic Table of Computer System Design Principles* arXiv preprint arXiv:2507.22098, 2025.


## HOW TO CONTRIBUTE

Contributions are very welcome. Good contributions might add a missing principle, sharpen an existing one, suggest a better grouping, or connect a principle to a classic systems paper.

Before opening a PR, please open an issue with:
  - **What** you would like to add or change.
  - **Why** it belongs here, especially how it is general across domains and distinct from nearby principles.
  - **Citations or examples**, with classic papers especially helpful.
