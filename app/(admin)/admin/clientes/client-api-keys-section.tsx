"use client";

import { useState } from "react";
import { Check, Copy, KeyRound, Loader2, Plus, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldRequiredMark,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, type StatusTone } from "@/components/status-badge";
import {
  useApiKeys,
  useCreateApiKey,
  useRevokeApiKey,
} from "@/lib/hooks/use-api-keys";
import { formatDateTime } from "@/lib/utils/format";
import { isApiError } from "@/types/api";
import type { ClientApiKey } from "@/types/domain";

function errorMessage(error: unknown, fallback: string): string {
  if (isApiError(error)) return error.message ?? fallback;
  if (error instanceof Error) return error.message;
  return fallback;
}

function keyStatus(apiKey: ClientApiKey): { label: string; tone: StatusTone } {
  if (apiKey.revokedAt) return { label: "Revocada", tone: "danger" };
  if (apiKey.expiresAt && new Date(apiKey.expiresAt).getTime() <= Date.now()) {
    return { label: "Expirada", tone: "warning" };
  }
  return { label: "Activa", tone: "success" };
}

/** `YYYY-MM-DD` from a date input → end of that day, local time, as ISO. */
function endOfDayIso(date: string): string {
  return new Date(`${date}T23:59:59`).toISOString();
}

function todayInputValue(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function ClientApiKeysSection({
  clientId,
}: {
  clientId: ClientApiKey["clientId"];
}) {
  const { data, isLoading, error, refetch, isFetching } = useApiKeys(clientId);
  const createMutation = useCreateApiKey(clientId);
  const revokeMutation = useRevokeApiKey(clientId);

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [expiresOn, setExpiresOn] = useState("");
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [revoking, setRevoking] = useState<ClientApiKey | null>(null);

  const openCreate = () => {
    setName("");
    setExpiresOn("");
    setCreateOpen(true);
  };

  const submitCreate = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Debe ingresar un nombre para la key");
      return;
    }
    try {
      const result = await createMutation.mutateAsync({
        name: trimmed,
        expiresAt: expiresOn ? endOfDayIso(expiresOn) : undefined,
      });
      setCreateOpen(false);
      setCopied(false);
      setCreatedKey(result.key);
    } catch (err) {
      toast.error(errorMessage(err, "No se pudo generar la key"));
    }
  };

  const copyKey = async () => {
    if (!createdKey) return;
    try {
      await navigator.clipboard.writeText(createdKey);
      setCopied(true);
      toast.success("Key copiada");
    } catch {
      toast.error("No se pudo copiar; selecciónala y cópiala a mano");
    }
  };

  const confirmRevoke = async () => {
    if (!revoking) return;
    try {
      await revokeMutation.mutateAsync(revoking.id);
      toast.success("Key revocada");
      setRevoking(null);
    } catch (err) {
      toast.error(errorMessage(err, "No se pudo revocar la key"));
    }
  };

  const apiKeys = data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Permiten que el sistema del cliente consulte sus reservas y
          contenedores (solo lectura) en <code>/api/v1</code>.
        </p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Generar key
        </Button>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>No se pudieron cargar las API keys</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3">
            <span>{errorMessage(error, "Error desconocido")}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Prefijo</TableHead>
              <TableHead>Creada</TableHead>
              <TableHead>Último uso</TableHead>
              <TableHead>Expira</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="w-10 text-right">
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((__, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-5 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : apiKeys.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10">
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <KeyRound className="h-8 w-8" />
                    <p className="text-sm">Este cliente no tiene API keys.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              apiKeys.map((apiKey) => {
                const status = keyStatus(apiKey);
                return (
                  <TableRow key={apiKey.id}>
                    <TableCell className="font-medium">{apiKey.name}</TableCell>
                    <TableCell>
                      <code className="text-xs">acm_{apiKey.prefix}_…</code>
                    </TableCell>
                    <TableCell>{formatDateTime(apiKey.createdAt)}</TableCell>
                    <TableCell>
                      {apiKey.lastUsedAt
                        ? formatDateTime(apiKey.lastUsedAt)
                        : "Nunca"}
                    </TableCell>
                    <TableCell>
                      {apiKey.expiresAt
                        ? formatDateTime(apiKey.expiresAt)
                        : "No expira"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge tone={status.tone} icon={null}>
                        {status.label}
                      </StatusBadge>
                    </TableCell>
                    <TableCell className="text-right">
                      {!apiKey.revokedAt && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setRevoking(apiKey)}
                        >
                          Revocar
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Generar API key</DialogTitle>
            <DialogDescription>
              Una key por sistema que se integra (p.ej. producción y pruebas),
              para poder revocarlas por separado.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="api-key-name">
                Nombre <FieldRequiredMark />
              </FieldLabel>
              <Input
                id="api-key-name"
                value={name}
                maxLength={100}
                placeholder="ERP producción"
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void submitCreate();
                  }
                }}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="api-key-expires">Expira el</FieldLabel>
              <Input
                id="api-key-expires"
                type="date"
                min={todayInputValue()}
                value={expiresOn}
                onChange={(e) => setExpiresOn(e.target.value)}
              />
              <FieldDescription>
                Opcional. Vacío = no expira (se puede revocar en cualquier
                momento).
              </FieldDescription>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={submitCreate}
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generando…
                </>
              ) : (
                "Generar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Show once. Closing only via the button, so the key isn't lost to a stray click. */}
      <Dialog open={!!createdKey}>
        <DialogContent
          className="sm:max-w-lg"
          showCloseButton={false}
          onEscapeKeyDown={(e) => e.preventDefault()}
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>API key generada</DialogTitle>
            <DialogDescription>
              Entrégala al cliente por un canal seguro. Se envía en el header{" "}
              <code>X-API-Key</code>.
            </DialogDescription>
          </DialogHeader>
          <Alert>
            <TriangleAlert className="h-4 w-4" />
            <AlertTitle>Solo se muestra esta vez</AlertTitle>
            <AlertDescription>
              No se puede volver a consultar. Si se pierde, revócala y genera
              otra.
            </AlertDescription>
          </Alert>
          <div className="flex items-center gap-2">
            <Input
              readOnly
              value={createdKey ?? ""}
              className="font-mono text-xs"
              onFocus={(e) => e.currentTarget.select()}
            />
            <Button type="button" variant="outline" onClick={copyKey}>
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              Copiar
            </Button>
          </div>
          <DialogFooter>
            <Button type="button" onClick={() => setCreatedKey(null)}>
              Ya la guardé
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Revoke */}
      <AlertDialog
        open={!!revoking}
        onOpenChange={(open) => !open && setRevoking(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Revocar API key?</AlertDialogTitle>
            <AlertDialogDescription>
              La key{" "}
              <span className="font-semibold text-foreground">
                {revoking?.name}
              </span>{" "}
              dejará de funcionar de inmediato y el sistema que la use recibirá
              error 401. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRevoke}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Revocar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
