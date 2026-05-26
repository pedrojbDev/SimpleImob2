"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";

type MeResponse = {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
};

export default function SettingsPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/auth/me", { credentials: "include" });
      const json = await response.json();
      if (!response.ok) {
        setError(json.error?.message ?? "Erro ao carregar usuario");
        return;
      }
      const payload = json.data as MeResponse;
      setName(payload.user.name);
      setEmail(payload.user.email);
    }

    load();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    const response = await fetch("/api/settings/profile", {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        email,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined
      })
    });

    const json = await response.json();
    if (!response.ok) {
      setError(json.error?.message ?? "Erro ao salvar configuracoes");
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setMessage("Configuracoes atualizadas");
  }

  async function logout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include"
    });
    router.push("/login");
    router.refresh();
  }

  return (
    <div>
      <PageHeader title="Configuracoes" description="Perfil e seguranca" />
      <Card>
        <form onSubmit={onSubmit} className="space-y-3">
          <label className="block text-sm text-slate-700">
            Nome
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="block text-sm text-slate-700">
            Email
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="block text-sm text-slate-700">
            Senha atual
            <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </label>
          <label className="block text-sm text-slate-700">
            Nova senha
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </label>

          {message ? <p className="text-sm font-medium text-emerald-700">{message}</p> : null}
          {error ? <p className="text-sm font-medium text-danger-700">{error}</p> : null}

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit">Salvar</Button>
            <Button type="button" variant="secondary" onClick={logout}>
              Sair
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
