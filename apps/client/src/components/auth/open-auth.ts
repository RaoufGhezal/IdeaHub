export type AuthMode = "login" | "register";

export const AUTH_EVENT = "ideahub:auth";

export function openAuth(mode: AuthMode) {
  window.dispatchEvent(new CustomEvent<AuthMode>(AUTH_EVENT, { detail: mode }));
}
