import { isServer, QueryClient } from "@tanstack/react-query";
import { CACHE_CONFIG } from "@/lib/config/env";

function makeQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: CACHE_CONFIG.staleTime,
                gcTime: CACHE_CONFIG.gcTime,
                refetchOnWindowFocus: false,
                retry: CACHE_CONFIG.retry,
                retryDelay: CACHE_CONFIG.retryDelay,
            },
            mutations: {
                retry: 0,
            },
        },
    });
}

let browserQueryClient: QueryClient | undefined = undefined;

export function getQueryClient() {
    if (isServer) {
        return makeQueryClient();
    }
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
}
