"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/ui/page-header";
import { labels, taskPriorities } from "@/lib/domain/client-enums";
import { Task } from "@/lib/domain/client-types";

export default function TasksPage() {
  const [items, setItems] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"pending" | "done" | "overdue" | "today">("pending");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [priority, setPriority] = useState("medium");
  const [leadId, setLeadId] = useState("");
  const [propertyId, setPropertyId] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams({ page: "1", pageSize: "100" });
    if (filter === "pending") {
      params.set("includeDone", "false");
    }
    if (filter === "done") {
      params.set("status", "done");
    }
    if (filter === "overdue") {
      params.set("overdue", "true");
    }
    if (filter === "today") {
      params.set("dueToday", "true");
    }
    return params.toString();
  }, [filter]);

  const load = useCallback(async () => {
    const response = await fetch(`/api/tasks?${query}`, { credentials: "include" });
    const json = await response.json();
    if (!response.ok) {
      setError(json.error?.message ?? "Erro ao carregar tarefas");
      return;
    }
    setItems(json.data);
    setError(null);
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/tasks", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title,
        description: description || null,
        dueAt: new Date(dueAt).toISOString(),
        priority,
        status: "pending",
        leadId: leadId || null,
        propertyId: propertyId || null
      })
    });

    const json = await response.json();
    if (!response.ok) {
      setError(json.error?.message ?? "Erro ao criar tarefa");
      return;
    }

    setTitle("");
    setDescription("");
    setDueAt("");
    setLeadId("");
    setPropertyId("");
    await load();
  }

  async function markAsDone(taskId: string) {
    await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: "done" })
    });

    await load();
  }

  async function removeTask(taskId: string) {
    await fetch(`/api/tasks/${taskId}`, {
      method: "DELETE",
      credentials: "include"
    });
    await load();
  }

  return (
    <div>
      <PageHeader title="Tarefas" description="Acompanhe follow-ups e pendencias" />

      <Card className="mb-4">
        <form onSubmit={createTask} className="grid grid-cols-1 gap-2 md:grid-cols-3">
          <Input placeholder="Titulo da tarefa" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} required />
          <Select value={priority} onChange={(e) => setPriority(e.target.value)}>
            {taskPriorities.map((item) => (
              <option key={item} value={item}>{labels.taskPriority[item]}</option>
            ))}
          </Select>
          <Input placeholder="Lead ID (opcional)" value={leadId} onChange={(e) => setLeadId(e.target.value)} />
          <Input placeholder="Imovel ID (opcional)" value={propertyId} onChange={(e) => setPropertyId(e.target.value)} />
          <Textarea placeholder="Descricao" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          <div className="md:col-span-3">
            <Button type="submit">Criar tarefa</Button>
          </div>
        </form>
      </Card>

      <Card className="mb-4">
        <div className="flex flex-wrap gap-2">
          <Button variant={filter === "pending" ? "primary" : "secondary"} onClick={() => setFilter("pending")}>Pendentes</Button>
          <Button variant={filter === "today" ? "primary" : "secondary"} onClick={() => setFilter("today")}>Hoje</Button>
          <Button variant={filter === "overdue" ? "primary" : "secondary"} onClick={() => setFilter("overdue")}>Atrasadas</Button>
          <Button variant={filter === "done" ? "primary" : "secondary"} onClick={() => setFilter("done")}>Concluidas</Button>
          <Button variant="secondary" onClick={load}>Atualizar</Button>
        </div>
      </Card>

      {error ? <Card className="mb-3 text-danger-700">{error}</Card> : null}

      <div className="space-y-2">
        {items.map((task) => {
          const isOverdue = task.status === "pending" && new Date(task.dueAt) < new Date();

          return (
            <Card key={task.id} className={isOverdue ? "border-danger-100 bg-danger-100/20" : undefined}>
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{task.title}</p>
                  <p className="text-sm text-slate-500">{task.description || "Sem descricao"}</p>
                  <p className="text-xs text-slate-500">Vence em: {new Date(task.dueAt).toLocaleString("pt-BR")}</p>
                  <p className="text-xs text-slate-500">
                    {task.lead ? `Lead: ${task.lead.fullName}` : "Sem lead"} | {task.property ? `Imovel: ${task.property.title}` : "Sem imovel"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={isOverdue ? "danger" : "default"}>{labels.taskStatus[task.status]}</Badge>
                  <Badge>{labels.taskPriority[task.priority]}</Badge>
                  {task.status !== "done" ? <Button onClick={() => markAsDone(task.id)}>Concluir</Button> : null}
                  <Button variant="danger" onClick={() => removeTask(task.id)}>Excluir</Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
