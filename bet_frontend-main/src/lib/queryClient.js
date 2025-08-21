import { QueryClient } from "@tanstack/react-query";
// const BASE_URL = "https://api.eeg88.info";
const BASE_URL = `${import.meta.env.VITE_BACKEND_URL}` || "http://localhost:5000";



async function throwIfResNotOk(res) {
  if (!res.ok) {
    const message = await res.text();
    throw new Error(`${res.status}: ${message}`);
  }
}

export async function apiRequest(method, url, body) {
  const fullUrl = `${BASE_URL}${url}`;
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "include", // Important for cookies
  };

  if (body && method !== "GET") {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(fullUrl, options);
  await throwIfResNotOk(res);
  return res;
}

export const getQueryFn = (options = {}) => {
  const { on401 = "returnNull" } = options;
  
  return async ({ queryKey }) => {
    const [url] = queryKey;
    try {
      const res = await apiRequest("GET", url);
      return await res.json();
    } catch (error) {
      if (error.message.includes("401") && on401 === "returnNull") {
        return null;
      }
      throw error;
    }
  };
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn(),
      retry: (failureCount, error) => {
        if (error.message?.includes("401")) return false;
        return failureCount < 3;
      },
    },
  },
});