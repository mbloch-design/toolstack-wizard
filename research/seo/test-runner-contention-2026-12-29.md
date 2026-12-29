# Deterministic unit/SSR test scheduling

Objective: keep the complete global Vitest suite and every existing per-test timeout intact. No test cases, mocks, assertions, coverage settings, or production app paths changed. Only `maxWorkers: 1` is set in the primary `vitest.config.ts`; specialized API/browser configs are unchanged.

Machine reports nine available logical CPU cores and 9.7 GiB RAM, but actual cgroup CPU quota is unavailable. Shared-runner contention is demonstrated rather than inferred from the CPU count. On the same installed dependency tree and with no other build running, original `main` (`3e0a130`) Ma Stack SSR isolated with one worker passed 2/2 (cold state 15.470s, warm 0.510s). Corrected SEO pilot v2 also passed 2/2 (18.704s cold, 1.070s warm). Prior compiled bundle import was 1.626s and actual four alias renderings 16–188ms, suggesting cold source transformation dominates; full catalogue 17 MiB is dynamically loaded, index 2 MiB eager, and the precise module hotspot is not established. We do not change app imports without proof.

Same seven test files, exact same 37 cases after catalogue materialization, independent invocations:

| Worker setting | Results | elapsed to final file | SSR cold | SSR warm | Figma FR pilot |
|---|---:|---:|---:|---:|---:|
| Default | 33 passed, 4 failed | 34.7s | timed out 20.02s | 9.23s | 28.53s |
| One | 37/37 | 50.9s | 18.87s | 0.90s | 2.99s |
| Two | 37/37 | 30.9s | 19.77s | 0.62s | 4.12s |

Default run failures include SSR cold timeout, Host page timeout and subsequent duplicate heading, typed editor presentation timeout. The two-worker run passes but only has 0.23s margin on the unchanged SSR 20s threshold. One worker gives more margin and reduces contention while preserving all tests and real SSR. The developer can explicitly request parallel workers on a dedicated machine, but the project default is conservative and deterministic. This is a scheduling change, not a bypass. Final full suite and build must pass unchanged before claiming completion.
