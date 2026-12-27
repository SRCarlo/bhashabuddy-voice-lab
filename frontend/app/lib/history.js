const HISTORY_KEY = "bhashabuddy-history";

export function saveHistory(item) {
  if (typeof window === "undefined") return false;

  try {
    const existing = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");

    const history = Array.isArray(existing) ? existing : [];

    history.unshift({
      id: Date.now(),
      createdAt: new Date().toISOString(),
      ...item,
    });

    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));

    window.dispatchEvent(new Event("bhashabuddy-history-updated"));

    return true;
  } catch (error) {
    console.error("Unable to save learning history:", error);
    return false;
  }
}

export function getHistory() {
  if (typeof window === "undefined") return [];

  try {
    const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");

    return Array.isArray(history) ? history : [];
  } catch {
    return [];
  }
}
