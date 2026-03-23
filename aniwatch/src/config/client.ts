import axios, { AxiosError, type AxiosRequestConfig, type AxiosResponse } from "axios";
import {
    ACCEPT_HEADER,
    USER_AGENT_HEADER,
    ACCEPT_ENCODING_HEADER,
    SRC_BASE_URL,
} from "../utils/constants.js";

const FALLBACK_DOMAINS = [
    "https://aniwatchtv.to",
    "https://hianimes.se",
];

const clientConfig: AxiosRequestConfig = {
    timeout: 10000,
    headers: {
        Accept: ACCEPT_HEADER,
        "User-Agent": USER_AGENT_HEADER,
        "Accept-Encoding": ACCEPT_ENCODING_HEADER,
    },
};

const client = axios.create(clientConfig);

client.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
        const config = error.config as AxiosRequestConfig & { _retryDomainIndex?: number };

        if (!config || !config.url) return Promise.reject(error);

        const isNetworkError = !error.response || error.response.status >= 500 || error.code === "ECONNABORTED";
        if (!isNetworkError) return Promise.reject(error);

        const retryIndex = (config._retryDomainIndex ?? 0) + 1;
        if (retryIndex >= FALLBACK_DOMAINS.length) return Promise.reject(error);

        const primaryDomain = FALLBACK_DOMAINS[0];
        const fallbackDomain = FALLBACK_DOMAINS[retryIndex];

        const originalUrl = config.url;
        const newUrl = originalUrl.replace(primaryDomain, fallbackDomain);

        if (newUrl === originalUrl) {
            // Try replacing the current base URL if it differs
            const currentBase = SRC_BASE_URL;
            const adjustedUrl = originalUrl.replace(currentBase, fallbackDomain);
            if (adjustedUrl === originalUrl) return Promise.reject(error);
            config.url = adjustedUrl;
        } else {
            config.url = newUrl;
        }

        config._retryDomainIndex = retryIndex;

        console.log(`[aniwatch] Primary domain failed, retrying with fallback: ${fallbackDomain}`);
        return client(config);
    }
);

export { client, AxiosError };
