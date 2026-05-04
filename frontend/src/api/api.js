const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export const buildApiUrl = (url = "") => {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  if (!url.startsWith("/")) {
    return `${API_BASE_URL}/${url}`;
  }

  return `${API_BASE_URL}${url}`;
};

const parseResponseBody = async (response) => {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  return text ? { message: text } : null;
};

export const apiFetch = async (url, options = {}) => {
  const isFormData = options?.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };

  let response;

  try {
    response = await fetch(buildApiUrl(url), {
      credentials: "include",
      headers,
      ...options,
    });
  } catch (error) {
    throw new Error(
      "Unable to reach the server. Please make sure the backend is running."
    );
  }

  const data = await parseResponseBody(response);

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || "Request failed"
    );
  }

  return data;
};

// Download functions for reports
export const downloadStudentReport = async (studentId, reportType, timeframe = 30) => {
  const response = await fetch(buildApiUrl(`/api/therapist/students/${studentId}/report/${reportType}/download?timeframe=${timeframe}`), {
    credentials: "include",
  });

  if (!response.ok) {
    const errorData = await parseResponseBody(response);
    throw new Error(errorData?.message || "Download failed");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  // Let the browser use the filename from Content-Disposition header
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};
