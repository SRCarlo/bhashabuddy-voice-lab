import { env } from "../config/env.js";

const BASE_URL = "https://api.sarvam.ai";

export async function sarvamRequest(path, options = {}) {
  const { timeout = 60000, headers = {}, ...fetchOptions } = options;

  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...fetchOptions,
      headers: {
        "api-subscription-key": env.sarvamApiKey,
        ...headers,
      },
      signal: AbortSignal.timeout(timeout),
    });
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      const timeoutError = new Error("Sarvam API request timed out");
      timeoutError.status = 504;
      throw timeoutError;
    }

    const networkError = new Error("Unable to connect to Sarvam API");
    networkError.status = 503;
    throw networkError;
  }

  const contentType = response.headers.get("content-type") || "";

  let data;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const error = new Error(
      typeof data === "object"
        ? data?.error?.message || data?.message || "Sarvam API request failed"
        : data || "Sarvam API request failed",
    );

    error.status = response.status;
    throw error;
  }

  return {
    data,
    headers: response.headers,
  };
}
