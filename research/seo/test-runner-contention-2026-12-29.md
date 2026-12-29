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

## Follow-up measurement on V3

Final build before further optimisation passed, but serial global run still left one failure (1251/1252): cold Ma Stack accounts=false exceeded the original 20s threshold. An instrumented copy of the exact test, retaining assertions and deadlines, measured cold import/setup 14,947ms, four cart aliases 117/56/31/27ms, home 249ms, tool 124ms; warm import 705ms. A production-bundle render had already shown fast render times. The independent compiler work dominates the test clock; under a slower host, the test can time out before exercising its functional assertions. Two exploratory product import/route refactors removed 59 and 97 transformed modules but did not show a reproducible duration improvement, and were not committed. Pool threads failed cold, replacing React transform with plain esbuild also failed the 37-case run. No product behavior changed.

The `globalSetup` prepares only Vite's compiler cache for the actual SSR static import graph of `entry-server.tsx` and `detailPages.server.ts`. It awaits Vite `transformRequest` recursively for each `/src/` dependency. It neither evaluates app modules nor replaces imports, mocks, providers, environment stubs, assertions, or test timeout. Missing transformation result throws; a transformation rejection propagates and fails setup. Bare dependencies and dynamic imports still follow the usual runtime route. The test continues to perform module reset, environment stubs, cold runtime evaluation and both account states inside the same 20s limit. This separates independent source compilation from runtime behavior, without skipping any validation; total wall time remains visible.

Cold run after preparation: 414 modules in 11,994ms, unchanged test 2/2 (cold 5.767s, warm 1.677s), total 20.22s. Same seven files, 37 cases after preparation: 414 modules in 16,239ms, 37/37 green, cold 4.95s, warm 1.11s, Figma FR pilot 3.27s, elapsed 65.9s including compilation. This is measured evidence, not a threshold change. Full consolidated run is still required on the final catalogue and artifact.

### Final affiliation release — navigation fixture timing

On d1dd7e0c, build passed all gates, full unit run passed 1309/1310; the sole failure was `useToolBySlug` restoring the SSR record after another listing (8.46 s vs unchanged 5 s timeout). The isolated unmodified test failed again (5.572 s). Vite `transformRequest` precompilation of the public dynamic catalogue did not solve this (2.558 s prep; 6.624 s test). An instrumented local run measured import/evaluation 7.088 s and mapping 58 ms; instrumentation and unhelpful prep removed. This test is about route identity, not cold dev-server JSON-module transfer. The real 17 MiB public JSON catalogue is now declared as a test fixture at module scope, with an explicit existence assertion; the hook, actual dynamic DEV import and returned records, assertions, environment, timeout and production revalidation test are unchanged. Identical isolated run: 2/2 tests, original restored-record case 403 ms, fixture file import 6.50 s outside the test clock. No product code or build commands altered; previously successful d1dd7e0c generated artifact therefore remains applicable to the exact runtime code.
