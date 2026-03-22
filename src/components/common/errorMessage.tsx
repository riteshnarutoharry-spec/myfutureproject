import Toaster from "./Toaster";

export const ErrorMessage = (
  err: any,
  fallback?: (status: number | null, message: string) => void
) => {
  const status: number | null =
    typeof err?.status === "number"
      ? err.status
      : typeof err?.originalStatus === "number"
        ? err.originalStatus
        : null;

  let message =
    err?.data?.message ||
    err?.message ||
    err?.error ||
    (status ? `Request failed with status ${status}` : "Something went wrong");

  // ----------------------------
  // FETCH_ERROR (network / cors)
  // ----------------------------
  if (err?.status === "FETCH_ERROR") {
    message = "Network error. Please check your connection.";

    Toaster({
      type: "warning",
      title: "Network Error",
      description: message,
      duration: 10000,
    });

    if (fallback) fallback(status, message);
    return;
  }

  // ----------------------------
  // 502 / 504 gateway errors
  // ----------------------------
  if (status === 502 || status === 504) {
    const desc = `${status} Gateway Timeout`;

    Toaster({
      type: "warning",
      title: "Mapping failed",
      description: desc,
      duration: 10000,
    });

    if (fallback) fallback(status, desc);
    return;
  }

  // ----------------------------
  // Default API error handler
  // ----------------------------
  if (err && "data" in err) {
    message = err.data?.message ?? message;
  }

  Toaster({
    type: "warning",
    title: "Mapping failed",
    description: message,
    duration: 10000,
  });

  if (fallback) fallback(status, message);
};
