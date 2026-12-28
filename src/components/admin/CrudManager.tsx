"use client";

import { ArrowRightLeft, Pencil, Play, Plus, Search, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CloudinaryUploader } from "@/components/admin/CloudinaryUploader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { SafeImage } from "@/components/public/SafeImage";
import { formatInr, pickText, type Lang } from "@/lib/i18n";
import { normalizeImageUrl, parseVideoUrl } from "@/lib/media-security";

export type FieldDef = {
  key: string;
  labelEn: string;
  labelTe: string;
  type: "text" | "textarea" | "number" | "select" | "checkbox" | "date" | "tel" | "email" | "url";
  required?: boolean;
  full?: boolean;
  options?: Array<{ value: string; en: string; te: string }>;
  hintEn?: string;
  hintTe?: string;
  min?: number;
  max?: number;
};

export type ColumnDef = {
  key: string;
  labelEn: string;
  labelTe: string;
  type?: "text" | "price" | "status" | "thumb" | "boolean";
};

export type AdminRecord = Record<string, string | number | boolean | null | undefined> & { id: number };

export function CrudManager({
  lang,
  titleEn,
  titleTe,
  descEn,
  descTe,
  apiBase,
  items,
  fields,
  columns,
  filterKey,
  filterOptions,
  cloudinaryFolder,
  isGallery,
  allowConvert,
  defaultValues,
}: {
  lang: Lang;
  titleEn: string;
  titleTe: string;
  descEn: string;
  descTe: string;
  apiBase: string;
  items: AdminRecord[];
  fields: FieldDef[];
  columns: ColumnDef[];
  filterKey: string;
  filterOptions: Array<{ value: string; en: string; te: string }>;
  cloudinaryFolder?:
    | "anantha-studio/gallery"
    | "anantha-studio/products"
    | "anantha-studio/services";
  isGallery?: boolean;
  allowConvert?: boolean;
  defaultValues: Record<string, string | number | boolean>;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formState, setFormState] = useState<Record<string, string | number | boolean>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  function openAdd() {
    setEditingId(null);
    setFormState({ ...defaultValues });
    setError("");
    setModalOpen(true);
  }

  function openEdit(item: AdminRecord) {
    setEditingId(item.id);
    const next: Record<string, string | number | boolean> = {};
    for (const f of fields) {
      const val = item[f.key];
      if (f.type === "checkbox") next[f.key] = Boolean(val);
      else if (f.type === "number") next[f.key] = Number(val ?? 0);
      else next[f.key] = String(val ?? "");
    }
    setFormState(next);
    setError("");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {};
      for (const f of fields) {
        const raw = formState[f.key];
        if (f.type === "checkbox") payload[f.key] = Boolean(raw);
        else if (f.type === "number") payload[f.key] = Number(raw ?? 0);
        else payload[f.key] = String(raw ?? "").trim();
      }
      const url = editingId ? `${apiBase}/${editingId}` : apiBase;
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? pickText(lang, "Unable to save record.", "సేవ్ చేయడం సాధ్యం కాలేదు."));
        return;
      }
      setModalOpen(false);
      showToast(pickText(lang, "Record saved.", "రికార్డు సేవ్ అయింది."));
      router.refresh();
    } catch {
      setError(pickText(lang, "Network error while saving.", "సేవ్ చేయడంలో లోపం."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm(pickText(lang, "Delete this record permanently?", "ఈ రికార్డును తొలగించాలా?"))) return;
    const res = await fetch(`${apiBase}/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast(pickText(lang, "Record deleted.", "రికార్డు తొలగించబడింది."));
      router.refresh();
    } else {
      showToast(pickText(lang, "Delete failed.", "తొలగించడం విఫలమైంది."));
    }
  }

  async function handleConvert(id: number) {
    if (!confirm(pickText(lang, "Convert this enquiry into a pending booking?", "ఈ విచారణను పెండింగ్ బుకింగ్‌గా మార్చాలా?"))) return;
    const res = await fetch(`${apiBase}/${id}/convert`, { method: "POST" });
    const data = (await res.json()) as { error?: string };
    if (res.ok) {
      showToast(pickText(lang, "Booking created.", "బుకింగ్ సృష్టించబడింది."));
      router.refresh();
    } else {
      showToast(data.error ?? pickText(lang, "Conversion failed.", "మార్చడం విఫలమైంది."));
    }
  }

  const filtered = items.filter((item) => {
    const rawFilterVal = item[filterKey];
    const filterStr =
      typeof rawFilterVal === "boolean" ? (rawFilterVal ? "true" : "false") : String(rawFilterVal ?? "");
    if (filter !== "all" && filterStr !== filter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return Object.values(item).some((v) => String(v ?? "").toLowerCase().includes(q));
  });

  function renderBadge(val: unknown) {
    return <StatusBadge value={val} />;
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium sm:text-4xl">
            {pickText(lang, titleEn, titleTe)}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            {pickText(lang, descEn, descTe)}
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-xs font-bold transition hover:-translate-y-0.5"
          style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
        >
          <Plus className="h-4 w-4" />
          <span>{pickText(lang, "Add record", "రికార్డు జోడించండి")}</span>
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="mb-4 rounded-xl border px-4 py-2.5 text-xs font-bold"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--accent)" }}
        >
          {toast}
        </div>
      )}

      <section className="glass-surface overflow-hidden rounded-2xl border">
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b p-4"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--muted)" }} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={pickText(lang, "Search records…", "వెతకండి…")}
                aria-label={pickText(lang, "Search records", "రికార్డులను వెతకండి")}
                className="min-h-[42px] w-full rounded-xl border pl-9 pr-3 text-sm outline-none focus:border-[var(--accent)]"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label={pickText(lang, "Filter status", "ఫిల్టర్")}
              className="min-h-[42px] rounded-xl border px-3 text-sm outline-none focus:border-[var(--accent)]"
              style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
            >
              <option value="all">{pickText(lang, "All statuses", "అన్ని స్థితులు")}</option>
              {filterOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {pickText(lang, o.en, o.te)}
                </option>
              ))}
            </select>
          </div>

          <span className="tabular-nums text-xs" style={{ color: "var(--muted)" }}>
            {filtered.length} {pickText(lang, "records", "రికార్డులు")}
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm" style={{ color: "var(--muted)" }}>
            {pickText(lang, "No matching records found.", "సరిపోలే రికార్డులు లేవు.")}
          </div>
        ) : isGallery ? (
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const isVid = item.mediaType === "video";
              const vid = isVid && item.videoUrl ? parseVideoUrl(String(item.videoUrl)) : null;
              const thumb = normalizeImageUrl(String(item.imageUrl ?? "")) || vid?.thumbUrl || "";
              return (
                <article
                  key={item.id}
                  className="relative overflow-hidden rounded-lg border"
                  style={{ borderColor: "var(--line)", backgroundColor: "var(--bg)" }}
                >
                  <div className="relative aspect-[16/10]">
                    <SafeImage
                      src={thumb}
                      samplePhoto={String(item.samplePhoto ?? "studio")}
                      alt={String(item.titleEn ?? "")}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    {isVid && (
                      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        <Play className="h-3 w-3 fill-current" />
                        <span>{pickText(lang, "Video", "వీడియో")}</span>
                      </span>
                    )}
                  </div>
                  <div className="grid gap-2.5 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold">
                        {pickText(lang, String(item.titleEn ?? ""), String(item.titleTe ?? ""))}
                      </h3>
                      {renderBadge(Boolean(item.published))}
                    </div>
                    <div className="text-xs" style={{ color: "var(--muted)" }}>
                      {String(item.category ?? "")}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded border px-3 text-xs font-semibold hover:border-[var(--accent)]"
                        style={{ borderColor: "var(--line-strong)" }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>{pickText(lang, "Edit", "సవరించు")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded border px-3 text-xs font-semibold"
                        style={{ borderColor: "var(--line-strong)", color: "var(--red)" }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{pickText(lang, "Delete", "తొలగించు")}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr
                  className="border-b text-[11px] uppercase tracking-wider"
                  style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)", color: "var(--muted)" }}
                >
                  {columns.map((c) => (
                    <th key={c.key} className="px-4 py-3 font-bold">
                      {pickText(lang, c.labelEn, c.labelTe)}
                    </th>
                  ))}
                  <th className="px-4 py-3 font-bold">{pickText(lang, "Actions", "చర్యలు")}</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--line)" }}>
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--surface-soft)]/50">
                    {columns.map((col) => {
                      const val = item[col.key];
                      if (col.type === "price") {
                        return (
                          <td key={col.key} className="tabular-nums px-4 py-3.5 font-semibold">
                            {formatInr(Number(val ?? 0))}
                          </td>
                        );
                      }
                      if (col.type === "status" || col.type === "boolean") {
                        return (
                          <td key={col.key} className="px-4 py-3.5">
                            {renderBadge(val)}
                          </td>
                        );
                      }
                      if (col.type === "thumb") {
                        return (
                          <td key={col.key} className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded">
                                <SafeImage
                                  src={String(item.imageUrl ?? "")}
                                  samplePhoto={String(item.samplePhoto ?? "studio")}
                                  alt={String(val ?? "")}
                                  fill
                                  sizes="56px"
                                  className="object-cover"
                                />
                              </div>
                              <span className="font-semibold">{String(val ?? "—")}</span>
                            </div>
                          </td>
                        );
                      }
                      return (
                        <td key={col.key} className="max-w-[260px] break-words px-4 py-3.5">
                          {String(val ?? "—") || "—"}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded border px-2.5 text-xs font-semibold hover:border-[var(--accent)]"
                          style={{ borderColor: "var(--line-strong)" }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{pickText(lang, "Edit", "సవరించు")}</span>
                        </button>
                        {allowConvert && String(item.status) !== "Converted" && (
                          <button
                            type="button"
                            onClick={() => handleConvert(item.id)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded border px-2.5 text-xs font-semibold hover:border-[var(--accent)]"
                            style={{ borderColor: "var(--line-strong)", color: "var(--accent-strong)" }}
                          >
                            <ArrowRightLeft className="h-3.5 w-3.5" />
                            <span>{pickText(lang, "Convert", "బుకింగ్ చేయండి")}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded border px-2.5 text-xs font-semibold"
                          style={{ borderColor: "var(--line-strong)", color: "var(--red)" }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{pickText(lang, "Delete", "తొలగించు")}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? "Edit record" : "Add record"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSave}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
          >
            <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
              <h2 className="font-display text-2xl font-medium">
                {editingId
                  ? pickText(lang, "Edit record", "రికార్డు సవరించండి")
                  : pickText(lang, "Add record", "రికార్డు జోడించండి")}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close dialog"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border"
                style={{ borderColor: "var(--line-strong)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2">
              {cloudinaryFolder && (
                <div className="sm:col-span-2">
                  <CloudinaryUploader
                    folder={cloudinaryFolder}
                    lang={lang}
                    onUploaded={(url) => setFormState((prev) => ({ ...prev, imageUrl: url }))}
                  />
                </div>
              )}

              {fields.map((f) => {
                const val = formState[f.key];
                if (f.type === "checkbox") {
                  return (
                    <label key={f.key} className="flex min-h-[44px] items-center gap-2.5 text-sm font-semibold sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) => setFormState((p) => ({ ...p, [f.key]: e.target.checked }))}
                        className="h-4 w-4"
                      />
                      <span>{pickText(lang, f.labelEn, f.labelTe)}</span>
                    </label>
                  );
                }
                return (
                  <div key={f.key} className={f.full ? "sm:col-span-2" : ""}>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider">
                      {pickText(lang, f.labelEn, f.labelTe)} {f.required !== false ? "*" : ""}
                    </label>
                    {f.type === "textarea" ? (
                      <textarea
                        rows={3}
                        required={f.required !== false}
                        value={String(val ?? "")}
                        onChange={(e) => setFormState((p) => ({ ...p, [f.key]: e.target.value }))}
                        className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                        style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
                      />
                    ) : f.type === "select" ? (
                      <select
                        required={f.required !== false}
                        value={String(val ?? "")}
                        onChange={(e) => setFormState((p) => ({ ...p, [f.key]: e.target.value }))}
                        className="min-h-[42px] w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                        style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
                      >
                        {f.options?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {pickText(lang, o.en, o.te)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={f.type}
                        required={f.required !== false}
                        min={f.min}
                        max={f.max}
                        value={String(val ?? "")}
                        onChange={(e) => setFormState((p) => ({ ...p, [f.key]: e.target.value }))}
                        className="min-h-[42px] w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                        style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
                      />
                    )}
                    {(f.hintEn || f.hintTe) && (
                      <p className="mt-1 text-[11px]" style={{ color: "var(--muted)" }}>
                        {pickText(lang, f.hintEn ?? "", f.hintTe ?? "")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5" style={{ borderColor: "var(--line)" }}>
              <span className="text-xs font-semibold" style={{ color: "var(--red)" }}>
                {error}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[42px] rounded-full border px-4 text-xs font-bold"
                  style={{ borderColor: "var(--line-strong)" }}
                >
                  {pickText(lang, "Cancel", "రద్దు")}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[42px] rounded-full px-5 text-xs font-bold"
                  style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
                >
                  {saving ? pickText(lang, "Saving...", "సేవ్ అవుతోంది...") : pickText(lang, "Save record", "సేవ్ చేయండి")}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
