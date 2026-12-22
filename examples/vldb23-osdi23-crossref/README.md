# Comparing FastFlow and AlpaServe

[FastFlow](https://jarulraj.github.io/periodic-table/use-cases/paper-card-explorer/?paper=vldb2023-98&conf=VLDB+2023&similar=1) (VLDB 2023) addresses stalls in model training. When local CPUs cannot prepare data fast enough to keep the GPUs busy, FastFlow estimates training throughput for alternative placements of preprocessing operators on local and remote CPUs.

[AlpaServe](https://jarulraj.github.io/periodic-table/use-cases/paper-card-explorer/?paper=osdi23-37&conf=OSDI+2023&similar=1) (OSDI 2023) addresses delays in model serving. A burst of requests for one model can overload a GPU while others sit idle. AlpaServe considers partitioning a model across several GPUs even when it fits on one. It simulates alternative placements to estimate the fraction of requests that meet their latency targets.

Both systems identify a bottleneck (**Bo**, Bottleneck-Oriented Optimisation) and use performance estimates (**Cm**, Cost-based Planning) to decide where to run the computation (**Fp**, Function Placement). The FastFlow card also identifies **Pm** (Policy/Mechanism Separation): the policy that decides what to offload is separate from the operator that carries out the decision.

This comparison builds on [Yeounoh Chung's cross-conference analysis](https://github.com/jarulraj/periodic-table/pull/5) and uses the current paper cards.
