import axios from "axios";

export function errorMessage(cause: unknown, fallback: string): string {
  if (axios.isAxiosError(cause)) {
    const data: unknown = cause.response?.data;
    if (data && typeof data === "object") {
      if (
        "message" in data &&
        typeof data.message === "string" &&
        data.message
      ) {
        return data.message;
      }
      if ("detail" in data && typeof data.detail === "string" && data.detail) {
        return data.detail;
      }
    }
  }
  return fallback;
}
