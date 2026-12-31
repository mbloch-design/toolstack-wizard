/** Suspense-compatible, immutable per-tab resource. No empty catalogue is
 * exposed while waiting. A deliberate preload may retry a failed request;
 * render itself never loops a failed import. */
export function createCatalogResource<T>(load: () => Promise<T>) {
  let status: "idle" | "pending" | "ready" | "failed" = "idle";
  let pending: Promise<T> | undefined;
  let value: T;
  let failure: unknown;
  const preload = (): Promise<T> => {
    if (status === "ready" || status === "pending") return pending!;
    status = "pending";
    try {
      pending = Promise.resolve(load()).then(result => {
        value = result;
        status = "ready";
        return result;
      }, error => {
        failure = error;
        status = "failed";
        throw error;
      });
    } catch (error) {
      failure = error;
      status = "failed";
      pending = Promise.reject(error);
    }
    return pending;
  };
  return {
    preload,
    read(): T {
      if (status === "ready") return value;
      if (status === "failed") throw failure;
      throw preload();
    },
  };
}
