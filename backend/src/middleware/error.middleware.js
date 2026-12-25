export function errorMiddleware(error, req, res, next) {
  console.error(error);

  const status = error.status || 500;

  let message = error.message || "Internal server error";

  if (status === 403) {
    message = "Sarvam API authentication failed. Check your key.";
  }

  if (status === 402) {
    message = "Your API credits may be exhausted.";
  }

  if (status === 429) {
    message = "Sarvam rate limit reached. Please try again later.";
  }

  if (status === 503) {
    message = "Sarvam service is temporarily unavailable.";
  }

  res.status(status).json({
    success: false,
    message: process.env.NODE_ENV === "production" ? "Request failed" : message,
  });
}
