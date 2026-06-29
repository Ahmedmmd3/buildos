import React, { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { authedFetch } from "@/lib/authed-fetch";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Upload,
  FileText,
  FileCode,
  Trash2,
  MessageSquare,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Send,
  Loader2,
  FolderOpen,
  Image,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────

interface Blueprint {
  id: number;
  titleEn: string;
  titleAr: string;
  description: string | null;
  fileUrl: string;
  fileName: string;
  fileType: string;
  uploadedBy: string;
  version: number;
  createdAt: string;
}

interface BlueprintComment {
  id: number;
  blueprintId: number;
  authorName: string;
  role: string;
  comment: string;
  createdAt: string;
}

// ─── API helpers (direct fetch — blueprint endpoints not yet code-generated) ─

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await authedFetch(path, init);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null as T;
  return res.json();
}

// ─── Comment panel ───────────────────────────────────────────────────────────

function CommentsPanel({ blueprint, canComment }: { blueprint: Blueprint; canComment: boolean }) {
  const { t, lang } = useI18n();
  const { user, role } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [text, setText] = useState("");

  const { data: comments = [], isLoading } = useQuery<BlueprintComment[]>({
    queryKey: ["blueprint-comments", blueprint.id],
    queryFn: () => apiFetch(`/api/blueprints/${blueprint.id}/comments`),
  });

  const addComment = useMutation({
    mutationFn: (body: { authorName: string; role: string; comment: string }) =>
      apiFetch(`/api/blueprints/${blueprint.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["blueprint-comments", blueprint.id] });
      setText("");
      toast({ title: t("commentPosted") });
    },
    onError: () => toast({ title: t("errorGeneric"), variant: "destructive" }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment.mutate({
      authorName: user?.name ?? "Unknown",
      role: role ?? "engineer",
      comment: text.trim(),
    });
  };

  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-sm flex items-center gap-2">
        <MessageSquare className="w-4 h-4" />
        {t("comments")} ({comments.length})
      </h4>

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">{t("noComments")}</p>
      ) : (
        <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
          {comments.map((c) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg bg-secondary/50 p-3 text-sm"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{c.authorName}</span>
                  <Badge variant="outline" className="text-xs py-0">
                    {c.role}
                  </Badge>
                </div>
                <span className="text-xs text-muted-foreground">{formatDate(c.createdAt, lang)}</span>
              </div>
              <p className="text-foreground/80 leading-snug">{c.comment}</p>
            </motion.div>
          ))}
        </div>
      )}

      {canComment && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("commentText")}
            className="flex-1 resize-none text-sm"
          />
          <Button
            type="submit"
            size="sm"
            disabled={!text.trim() || addComment.isPending}
            className="self-end"
          >
            {addComment.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      )}
    </div>
  );
}

// ─── Blueprint card ──────────────────────────────────────────────────────────

function BlueprintCard({
  blueprint,
  isEngineer,
  onDelete,
}: {
  blueprint: Blueprint;
  isEngineer: boolean;
  onDelete: (id: number) => void;
}) {
  const { t, lang } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const title = lang === "ar" ? blueprint.titleAr : blueprint.titleEn;
  const isPdf = blueprint.fileType === "application/pdf";
  const isImage = blueprint.fileType.startsWith("image/") && !blueprint.fileType.includes("dwg");
  const fileServingUrl = `/api/storage/objects/${blueprint.fileUrl}`;

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isPdf ? "bg-destructive/10 text-destructive" : isImage ? "bg-primary/10 text-primary" : "bg-amber-500/10 text-amber-600"}`}>
              {isPdf ? <FileText className="w-5 h-5" /> : isImage ? <Image className="w-5 h-5" /> : <FileCode className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold truncate">{title}</h3>
              <p className="text-xs text-muted-foreground truncate">{blueprint.fileName}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              asChild
            >
              <a href={fileServingUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4" />
              </a>
            </Button>
            {isEngineer && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => onDelete(blueprint.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-muted-foreground">
          <span>{t("blueprintUploadedBy")}: <span className="text-foreground font-medium">{blueprint.uploadedBy}</span></span>
          <span>{formatDate(blueprint.createdAt, lang)}</span>
          <Badge variant="secondary">v{blueprint.version}</Badge>
        </div>

        {blueprint.description && (
          <p className="text-sm text-muted-foreground mt-2 leading-snug">{blueprint.description}</p>
        )}

        {/* Expanded: file preview + comments */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-4">
                {/* File preview */}
                {isPdf ? (
                  <div className="rounded-lg overflow-hidden border border-border bg-secondary/20">
                    <iframe
                      src={fileServingUrl}
                      className="w-full h-72"
                      title={title}
                    />
                  </div>
                ) : isImage ? (
                  <div className="rounded-lg overflow-hidden border border-border bg-secondary/20">
                    <img
                      src={fileServingUrl}
                      alt={title}
                      className="w-full max-h-72 object-contain"
                    />
                  </div>
                ) : (
                  <div className="rounded-lg border border-border bg-amber-500/5 flex flex-col items-center justify-center gap-3 py-10">
                    <FileCode className="w-12 h-12 text-amber-500" />
                    <p className="text-sm text-muted-foreground">{t("cadFile")}</p>
                    <a
                      href={fileServingUrl}
                      download={blueprint.fileName}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                    >
                      <ExternalLink className="w-4 h-4" />
                      {t("viewFile")}
                    </a>
                  </div>
                )}

                <div className="border-t border-border pt-4">
                  <CommentsPanel blueprint={blueprint} canComment={true} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

// ─── Upload dialog ───────────────────────────────────────────────────────────

function UploadDialog({ open, onClose, onUploaded }: { open: boolean; onClose: () => void; onUploaded: () => void }) {
  const { t } = useI18n();
  const { user } = useAuth();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ titleEn: "", titleAr: "", description: "" });
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const reset = () => {
    setForm({ titleEn: "", titleAr: "", description: "" });
    setFile(null);
    setIsUploading(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !form.titleEn.trim() || !form.titleAr.trim()) return;

    setIsUploading(true);
    try {
      // 1. Request presigned URL
      const { uploadURL, objectPath } = await apiFetch<{ uploadURL: string; objectPath: string }>(
        "/api/storage/uploads/request-url",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
        }
      );

      // 2. Upload file directly to GCS
      await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      // 3. Create blueprint record
      await apiFetch("/api/blueprints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleEn: form.titleEn.trim(),
          titleAr: form.titleAr.trim(),
          description: form.description.trim() || undefined,
          fileUrl: objectPath,
          fileName: file.name,
          fileType: file.type,
          uploadedBy: user?.name ?? "Engineer",
        }),
      });

      toast({ title: t("blueprintCreated") });
      onUploaded();
      handleClose();
    } catch (err) {
      console.error(err);
      toast({ title: t("errorGeneric"), variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("uploadBlueprintTitle")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>{t("blueprintTitleEn")}</Label>
            <Input
              value={form.titleEn}
              onChange={(e) => setForm((f) => ({ ...f, titleEn: e.target.value }))}
              placeholder="Residential Complex — Ground Floor"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>{t("blueprintTitleAr")}</Label>
            <Input
              value={form.titleAr}
              onChange={(e) => setForm((f) => ({ ...f, titleAr: e.target.value }))}
              placeholder="مجمع سكني — الطابق الأرضي"
              dir="rtl"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>{t("blueprintDescription")}</Label>
            <Textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="resize-none"
            />
          </div>
          <div className="space-y-2">
            <Label>{t("blueprintFile")}</Label>
            <div
              className="border-2 border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              {file ? (
                <div className="flex items-center justify-center gap-2 text-sm">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="font-medium truncate max-w-xs">{file.name}</span>
                  <span className="text-muted-foreground">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
                </div>
              ) : (
                <div className="text-muted-foreground text-sm">
                  <Upload className="w-6 h-6 mx-auto mb-1" />
                  <p>{t("blueprintUploadHint")}</p>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,image/png,image/jpeg,image/webp,.dwg,.dxf,.dwf,.ifc,.rvt,.nwd,.step,.stp,.iges,.igs,.stl,.skp,.pln"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isUploading}>
              {t("cancel") as string}
            </Button>
            <Button type="submit" disabled={!file || !form.titleEn || !form.titleAr || isUploading}>
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin me-2" />
                  {t("uploading")}
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 me-2" />
                  {t("uploadBlueprint")}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function Blueprints() {
  const { t } = useI18n();
  const { role } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [uploadOpen, setUploadOpen] = useState(false);

  const isEngineer = role === "engineer" || role === "admin";

  const { data: blueprints = [], isLoading } = useQuery<Blueprint[]>({
    queryKey: ["blueprints"],
    queryFn: () => apiFetch("/api/blueprints"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      apiFetch(`/api/blueprints/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["blueprints"] });
      toast({ title: t("blueprintDeleted") });
    },
    onError: () => toast({ title: t("errorGeneric"), variant: "destructive" }),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">{t("blueprintsHeading")}</h1>
          <p className="text-muted-foreground mt-1">{t("blueprintsTagline")}</p>
        </div>
        {isEngineer && (
          <Button onClick={() => setUploadOpen(true)} className="gap-2 shrink-0">
            <Upload className="w-4 h-4" />
            {t("uploadBlueprint")}
          </Button>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : blueprints.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-24 text-muted-foreground"
        >
          <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium">{t("noBlueprints")}</p>
          {isEngineer && (
            <Button variant="outline" className="mt-4 gap-2" onClick={() => setUploadOpen(true)}>
              <Upload className="w-4 h-4" />
              {t("uploadBlueprint")}
            </Button>
          )}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        >
          <AnimatePresence>
            {blueprints.map((bp, i) => (
              <motion.div
                key={bp.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ delay: i * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <BlueprintCard
                  blueprint={bp}
                  isEngineer={isEngineer}
                  onDelete={(id) => deleteMutation.mutate(id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <UploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={() => qc.invalidateQueries({ queryKey: ["blueprints"] })}
      />
    </div>
  );
}
