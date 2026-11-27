const configuredBase = import.meta.env.VITE_API_BASE_URL || "/api";
const apiBase = configuredBase.replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest(
  path,
  { method = "GET", body, headers: extraHeaders = {}, rawBody = false } = {},
) {
  let response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      method,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(body === undefined
          ? {}
          : {
              "Content-Type": rawBody
                ? extraHeaders["Content-Type"] || "application/octet-stream"
                : "application/json",
            }),
        ...extraHeaders,
      },
      ...(body === undefined
        ? {}
        : { body: rawBody ? body : JSON.stringify(body) }),
    });
  } catch {
    throw new Error("Cannot reach the API. Make sure the backend is running.");
  }

  if (response.status === 204) return null;

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    throw new ApiError(result.message || "The request failed.", response.status);
  }
  return result;
}
