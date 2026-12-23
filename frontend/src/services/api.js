import { localUrl } from "../utils/urls";
export async function api(path, options = {}) {
  const response = await fetch(localUrl("api/" + path), {
    credentials: "same-origin",
    ...options,
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(
      "The server returned an unexpected response. Please try again.",
    );
  }
  if (
    !response.ok &&
    !(response.status === 404 && data.route?.kind === "404")
  ) {
    const error = new Error(
      data.message || "The request could not be completed.",
    );
    error.errors = data.errors || {};
    error.status = response.status;
    throw error;
  }
  return data;
}
