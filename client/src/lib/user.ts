
import { apiRequest } from "./api";
import type { SyncUserResponse } from "../types/user";

export function syncUser(token: string) {
  return apiRequest<SyncUserResponse>(
    "/api/auth/sync",
    token,
    {
      method: "POST",
    },
  );
}
