import { apiGet, apiPatch, apiPost } from "@/lib/api/client";
import type { ClientApiKey } from "@/types/domain";

type ClientId = ClientApiKey["clientId"];
type ApiKeyId = ClientApiKey["id"];

export type CreateApiKeyPayload = {
  name: string;
  /** ISO 8601; omitted = never expires. */
  expiresAt?: string;
};

/** The plaintext `key` exists only in this response — it can't be fetched again. */
export type CreatedApiKey = {
  key: string;
  apiKey: ClientApiKey;
};

export function listApiKeys(clientId: ClientId): Promise<ClientApiKey[]> {
  return apiGet<ClientApiKey[]>(`/clients/${clientId}/api-keys`);
}

export function createApiKey(
  clientId: ClientId,
  payload: CreateApiKeyPayload
): Promise<CreatedApiKey> {
  return apiPost<CreatedApiKey>(`/clients/${clientId}/api-keys`, payload);
}

export function revokeApiKey(
  clientId: ClientId,
  apiKeyId: ApiKeyId
): Promise<ClientApiKey> {
  return apiPatch<ClientApiKey>(
    `/clients/${clientId}/api-keys/${apiKeyId}/revoke`
  );
}
