export class SessionExpiredError extends Error {
  constructor() {
    super("Session expired");
    this.name = "SessionExpiredError";
  }
}

export async function authedFetch(
  input: string | URL | Request,
  init?: RequestInit,
): Promise<Response> {
  const res = await fetch(input, {
    credentials: "include",
    ...init,
  });

  if (res.status === 401) {
    window.dispatchEvent(new CustomEvent("buildos:session-expired", { bubbles: true }));
    throw new SessionExpiredError();
  }

  return res;
}
