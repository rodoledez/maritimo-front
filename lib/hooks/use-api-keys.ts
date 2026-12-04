"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createApiKey,
  listApiKeys,
  revokeApiKey,
  type CreateApiKeyPayload,
} from "@/lib/api/api-keys";
import type { ClientApiKey } from "@/types/domain";

type ClientId = ClientApiKey["clientId"];
type ApiKeyId = ClientApiKey["id"];

function apiKeysKey(clientId: ClientId) {
  return ["clients", String(clientId), "api-keys"] as const;
}

export function useApiKeys(clientId: ClientId | null) {
  return useQuery({
    queryKey: apiKeysKey(clientId ?? ""),
    queryFn: () => listApiKeys(clientId as ClientId),
    enabled: clientId != null,
  });
}

export function useCreateApiKey(clientId: ClientId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateApiKeyPayload) =>
      createApiKey(clientId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: apiKeysKey(clientId) }),
  });
}

export function useRevokeApiKey(clientId: ClientId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (apiKeyId: ApiKeyId) => revokeApiKey(clientId, apiKeyId),
    onSuccess: () => qc.invalidateQueries({ queryKey: apiKeysKey(clientId) }),
  });
}
