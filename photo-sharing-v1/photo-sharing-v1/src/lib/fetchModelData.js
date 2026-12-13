// In development, Create React App proxies these relative requests to the
// Express server. This also works when the app is opened through Codespaces.
export const API_BASE = process.env.REACT_APP_API_BASE || "";

export const imageUrl = (fileName) =>
  `${API_BASE}/images/${encodeURIComponent(fileName)}`;

async function fetchModel(url, options = {}) {
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(options.body && !isFormData
      ? { "Content-Type": "application/json" }
      : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${url}`, {
    credentials: "include",
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(
      data.message || data.error || `Request failed (${res.status})`,
    );
    error.status = res.status;
    throw error;
  }

  return data;
}

export default fetchModel;
