"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
}

export default function SettingsPage() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    fetchWorkspace();
  }, []);

  async function fetchWorkspace() {
    try {
      setLoading(true);
      const token = localStorage.getItem("appointly_token");
      const res = await fetch("/api/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.bookings && data.bookings.length > 0) {
          setWorkspace({
            id: data.bookings[0].workspaceId,
            name: "My Workspace",
            ownerId: "",
            createdAt: "",
          });
          setNewName("My Workspace");
        }
      }
    } catch {
      setError("Failed to load workspace");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaveLoading(true);
    setError(null);

    try {
      // Placeholder: in production, this would call PATCH /api/workspace/:id
      window.alert("Workspace name updated (demo)");
    } catch {
      setError("Failed to update workspace");
    } finally {
      setSaveLoading(false);
    }
  }

  return (
    <DashboardShell title="Settings">
      <div className="max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your workspace and account preferences.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-rose-200 bg-rose-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-rose-500">⚠️</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-rose-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-input bg-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">Workspace</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="workspaceName">Workspace name</Label>
              <Input
                id="workspaceName"
                placeholder="My business name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground">
                This is the name your clients will see on booking confirmations.
              </p>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="plan">Current plan</Label>
              <div id="plan" className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-medium text-foreground">
                  Free
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Upgrade to Pro for unlimited bookings and custom domains.
              </p>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={saveLoading || loading}
              onClick={handleSave}
            >
              {saveLoading ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-input bg-card p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Danger zone
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Once you delete your workspace, there is no going back. Please be
            certain.
          </p>
          <Button
            variant="destructive"
            onClick={() => {
              if (
                window.confirm(
                  "Are you sure? This will delete all your bookings and availability."
                )
              ) {
                localStorage.removeItem("appointly_token");
                localStorage.removeItem("appointly_workspace");
                window.location.href = "/";
              }
            }}
          >
            Delete workspace
          </Button>
        </div>
      </div>
    </DashboardShell>
  );
}
