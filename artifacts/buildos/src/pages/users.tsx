import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { roleLabel } from "@/lib/labels";
import { UserCog, UserPlus, Trash2, Users, Shield, Mail } from "lucide-react";

interface AppUser {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

const ROLES = ["admin", "client", "engineer", "contractor", "supplier"] as const;

const roleVariant: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  admin: "default",
  client: "secondary",
  engineer: "outline",
  contractor: "secondary",
  supplier: "outline",
};

function roleColor(role: string) {
  const map: Record<string, string> = {
    admin:      "bg-primary/15 text-primary border-primary/25",
    client:     "bg-blue-500/15 text-blue-400 border-blue-500/25",
    engineer:   "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    contractor: "bg-orange-400/15 text-orange-300 border-orange-400/25",
    supplier:   "bg-violet-500/15 text-violet-400 border-violet-500/25",
  };
  return map[role] ?? "bg-muted text-muted-foreground border-border";
}

export default function UsersPage() {
  const { t, lang } = useI18n();
  const { user: me } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AppUser | null>(null);

  const [form, setForm] = useState({ name: "", email: "", password: "", role: "client" });
  const [formError, setFormError] = useState("");

  const BASE = import.meta.env.BASE_URL;

  const { data: users = [], isLoading } = useQuery<AppUser[]>({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await fetch(`${BASE}api/users`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json();
    },
    staleTime: 30_000,
  });

  const addMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await fetch(`${BASE}api/users`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to add user");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast({ title: t("userAdded") });
      setAddOpen(false);
      setForm({ name: "", email: "", password: "", role: "client" });
      setFormError("");
    },
    onError: (err: Error) => {
      if (err.message.includes("Email already")) {
        setFormError(t("emailAlreadyExists"));
      } else {
        setFormError(err.message);
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`${BASE}api/users/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Failed to delete");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast({ title: t("userDeleted") });
      setDeleteTarget(null);
    },
    onError: (err: Error) => {
      toast({ title: err.message, variant: "destructive" });
      setDeleteTarget(null);
    },
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.role) return;
    addMutation.mutate(form);
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-SA", {
      year: "numeric", month: "short", day: "numeric",
    });

  const roleCounts = ROLES.map((r) => ({ role: r, count: users.filter((u) => u.role === r).length }));

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <UserCog className="w-7 h-7 text-primary" />
            {t("usersManagement")}
          </h1>
          <p className="text-muted-foreground mt-1">{t("usersManagementSubtitle")}</p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="gap-2">
          <UserPlus className="w-4 h-4" />
          {t("addUser")}
        </Button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card>
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {t("totalUsers")}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3">
            <p className="text-2xl font-bold">{users.length}</p>
          </CardContent>
        </Card>
        {roleCounts.map(({ role, count }) => (
          <Card key={role}>
            <CardHeader className="pb-1 pt-3 px-4">
              <CardTitle className="text-xs text-muted-foreground">{roleLabel(role, lang)}</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <p className="text-2xl font-bold">{count}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Users table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="font-semibold">{t("userName")}</TableHead>
                <TableHead className="font-semibold">
                  <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{t("userEmail")}</span>
                </TableHead>
                <TableHead className="font-semibold w-36">
                  <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" />{t("userRole")}</span>
                </TableHead>
                <TableHead className="font-semibold w-40">{t("orderedOn")}</TableHead>
                <TableHead className="w-16" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    {t("loading")}
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="w-10 h-10 opacity-30" />
                      {t("noUsersFound")}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((u) => {
                  const isMe = me?.id === u.id;
                  return (
                    <TableRow key={u.id} className={isMe ? "bg-primary/5" : "hover:bg-muted/30"}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 font-semibold text-sm text-muted-foreground">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-sm leading-none">{u.name}</p>
                            {isMe && <p className="text-[10px] text-primary mt-0.5">{lang === "ar" ? "أنت" : "You"}</p>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground font-mono">{u.email}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleColor(u.role)}`}>
                          {roleLabel(u.role, lang)}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(u.createdAt)}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8"
                          disabled={isMe}
                          title={isMe ? t("cannotDeleteSelf") : t("deleteUser")}
                          onClick={() => !isMe && setDeleteTarget(u)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add User Dialog */}
      <Dialog open={addOpen} onOpenChange={(o) => { setAddOpen(o); if (!o) { setFormError(""); setForm({ name: "", email: "", password: "", role: "client" }); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary" />
              {t("addUser")}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="u-name">{t("userName")}</Label>
              <Input
                id="u-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder={lang === "ar" ? "محمد العمري" : "John Smith"}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="u-email">{t("userEmail")}</Label>
              <Input
                id="u-email"
                type="email"
                value={form.email}
                onChange={(e) => { setForm((f) => ({ ...f, email: e.target.value })); setFormError(""); }}
                placeholder="user@buildos.sa"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="u-pass">{t("userPassword")}</Label>
              <Input
                id="u-pass"
                type="password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="••••••••"
                minLength={6}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="u-role">{t("userRole")}</Label>
              <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v }))}>
                <SelectTrigger id="u-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {roleLabel(r, lang)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {formError && (
              <p className="text-sm text-destructive">{formError}</p>
            )}
            <DialogFooter className="gap-2 pt-2">
              <DialogClose asChild>
                <Button type="button" variant="outline">{t("cancel")}</Button>
              </DialogClose>
              <Button type="submit" disabled={addMutation.isPending} className="gap-2">
                <UserPlus className="w-4 h-4" />
                {addMutation.isPending ? t("saving") : t("addUser")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-destructive" />
              {t("deleteUser")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("confirmDeleteUser")}
              {deleteTarget && (
                <span className="block mt-2 font-semibold text-foreground">
                  {deleteTarget.name} — {deleteTarget.email}
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              disabled={deleteMutation.isPending}
            >
              {t("deleteUser")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
