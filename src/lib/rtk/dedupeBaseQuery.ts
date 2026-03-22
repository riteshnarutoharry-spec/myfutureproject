import type { BaseQueryFn } from "@reduxjs/toolkit/query";

const inFlightRequests = new Map<string, Promise<any>>();

export const dedupeBaseQuery = (baseQuery: BaseQueryFn): BaseQueryFn => {
  return async (args, api, extraOptions) => {

    const key = JSON.stringify(args).toLowerCase();

    // Same request already running → return same promise
    if (inFlightRequests.has(key)) {
        return await inFlightRequests.get(key)!;
    }

    const promise = (async () => {
      const result = await baseQuery(args, api, extraOptions);

      // Clear in-flight entry when done
      inFlightRequests.delete(key);

      return result;
    })();

    inFlightRequests.set(key, promise);

    return await promise;
  };
};
