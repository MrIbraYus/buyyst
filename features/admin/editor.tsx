import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ui/action-form";
import { PageTitle } from "@/components/ui/data";
import { requirePermission } from "@/lib/security/guard";
import { deleteRecord, saveRecord } from "./actions";
import { ImageField } from "./image-field";
import { fromMinor } from "./parse";
import { RolePanel, TicketPanel } from "./panels";
import { RESOURCES, type Field } from "./resources";

type Options = { value: string; label: string }[];
const control = "min-h-11 rounded-control border bg-surface px-3 py-2 text-base font-normal";

function Input({ field, value, options, resource }: { field: Field; value: unknown; options?: Options; resource: string }) {
  const text = value === null || value === undefined ? (field.initial ?? "")
    : field.type === "money" ? fromMinor(Number(value)) : field.type === "datetime" ? String(value).slice(0, 16)
    : field.type === "tags" ? (value as string[]).join(", ") : field.type === "specs" ? Object.entries(value as Record<string, string>).map(([k, v]) => `${k}: ${v}`).join("\n")
    : typeof value === "object" ? JSON.stringify(value) : String(value);
  if (field.type === "bool") {
    return <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name={field.name} defaultChecked={value === undefined ? field.initial === "on" : Boolean(value)} />{field.label}</label>;
  }
  if (field.type === "image") return <ImageField name={field.name} label={field.label} resource={resource} initial={text} required={field.required} />;
  const choices = field.options?.map((o) => ({ value: o, label: o.replaceAll("_", " ") })) ?? options;
  return (
    <label className="grid gap-1 text-sm font-semibold">{field.label}
      {field.type === "textarea" || field.type === "specs" || field.type === "map" ? <textarea name={field.name} defaultValue={text} required={field.required} rows={4} className={control} />
        : choices ? (
          <select name={field.name} defaultValue={text} required={field.required} className={control}>
            <option value="">Choose…</option>
            {choices.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ) : <input name={field.name} defaultValue={text} required={field.required} inputMode={field.type === "money" ? "decimal" : field.type === "int" ? "numeric" : undefined}
            type={field.type === "date" ? "date" : field.type === "datetime" ? "datetime-local" : "text"} className={control} />}
    </label>
  );
}

export async function ResourceEditor({ area, name, id, preset = {} }: { area: "admin" | "super-admin"; name: string; id: string; preset?: Record<string, string> }) {
  const resource = RESOURCES[name];
  const creating = id === "new";
  if (!resource?.fields || resource.area !== area || (creating && !resource.create)) notFound();
  const { supabase } = await requirePermission(resource.permission, `/${area}/${name}/${id}`);
  const column = resource.idColumn ?? "id";
  let record: Record<string, unknown> = preset;
  if (!creating) {
    const { data } = await supabase.from(resource.table).select("*").eq(column, decodeURIComponent(id)).maybeSingle();
    if (!data) notFound();
    record = data;
  }
  const fields = resource.fields.filter((f) => creating || !f.createOnly);
  const refs = new Map<string, Options>();
  for (const field of fields) {
    if (!field.ref) continue;
    const { data } = await supabase.from(field.ref.table).select(`id,${field.ref.label}`).order(field.ref.label).limit(1000);
    const rows = (data ?? []) as unknown as Record<string, string>[];
    refs.set(field.name, rows.filter((r) => r.id !== record.id).map((r) => ({ value: r.id, label: r[field.ref!.label] })));
  }
  const key = creating ? "" : String(record[column]);
  return (
    <>
      <PageTitle title={creating ? `New ${resource.singular}` : `Edit ${resource.singular}`} />
      <ActionForm action={saveRecord} submit="Save" className="grid max-w-xl gap-3" warnUnsaved>
        <input type="hidden" name="_resource" value={name} />
        <input type="hidden" name="_id" value={key} />
        {fields.map((f) => <Input key={f.name} resource={name} field={f} value={record[f.name]} options={refs.get(f.name)} />)}
      </ActionForm>
      {!creating && name === "support" && <TicketPanel ticketId={key} />}
      {!creating && name === "roles" && <RolePanel roleId={key} locked={record.key === "super_admin"} />}
      {!creating && resource.remove && (
        <details className="max-w-xl rounded-card border p-4">
          <summary className="cursor-pointer font-semibold text-danger">Delete this {resource.singular}</summary>
          <ActionForm action={deleteRecord} submit="Delete permanently" className="mt-3 grid gap-3">
            <input type="hidden" name="_resource" value={name} />
            <input type="hidden" name="_id" value={key} />
            <label className="flex gap-2 text-sm"><input type="checkbox" name="confirm" />I understand this cannot be undone.</label>
          </ActionForm>
        </details>
      )}
    </>
  );
}
