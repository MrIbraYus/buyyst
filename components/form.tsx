"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { Fragment, useId, useState, useTransition } from "react";
import { useForm, useWatch, type Control, type DefaultValues, type FieldValues, type Path, type Resolver } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Result } from "@/features/auth/result";
import { passwordStrength } from "@/lib/password";
import { cn } from "@/lib/utils";

export type Field<T> = {
  name: Path<T>;
  label: string;
  type?: "text" | "email" | "tel" | "password" | "date" | "select" | "textarea" | "checkbox" | "radio";
  autoComplete?: string;
  hint?: string;
  optional?: boolean;
  /** A heading printed above this field, to break up a long form. */
  group?: string;
  rows?: number;
  /** Shows how strong a new password is as it is typed. */
  strength?: boolean;
  options?: { value: string; label: string; hint?: string }[];
  /** Shows this field only while another one has this value. */
  showIf?: { name: Path<T>; is: string };
};

type Props<T extends FieldValues> = {
  /** The same schema the server action checks again. */
  schema: z.ZodType;
  fields: Field<T>[];
  defaults: DefaultValues<T>;
  submit: string;
  action: (values: T) => Promise<Result | undefined | void>;
};

const box = "w-full rounded-control border border-input bg-surface px-4 text-base aria-invalid:border-destructive";

function Strength<T extends FieldValues>({ control, name }: { control: Control<T>; name: Path<T> }) {
  const { score, label } = passwordStrength(String(useWatch({ control, name }) ?? ""));
  const colour = score <= 1 ? "bg-destructive" : score === 2 ? "bg-tangerine" : "bg-lime";
  return (
    <div aria-live="polite">
      <div aria-hidden className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((step) => <span key={step} className={cn("h-1.5 rounded-full", step <= score ? colour : "bg-muted")} />)}
      </div>
      {label && <p className="mt-1 text-sm text-muted-foreground">Password strength: <span className="font-semibold text-foreground">{label}</span></p>}
    </div>
  );
}

export function Form<T extends FieldValues>({ schema, fields, defaults, submit, action }: Props<T>) {
  const id = useId();
  const [result, setResult] = useState<Result>();
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [pending, start] = useTransition();
  // raw: the server receives what was typed and applies the schema itself.
  const resolver = zodResolver(schema as never, undefined, { raw: true }) as unknown as Resolver<T>;
  const { register, handleSubmit, control, formState: { errors } } = useForm<T>({ resolver, defaultValues: defaults });
  const values = useWatch({ control }) as Record<string, unknown>;

  return (
    // method="post" keeps passwords out of the address bar if this is submitted before scripts load.
    <form method="post" noValidate className="grid gap-4" onSubmit={handleSubmit((values) => {
      setResult(undefined);
      start(async () => setResult((await action(values)) ?? undefined));
    })}>
      {fields.filter((f) => !f.showIf || values[f.showIf.name] === f.showIf.is).map((f) => {
        const fieldId = `${id}-${f.name}`;
        const error = errors[f.name]?.message as string | undefined;
        const common = { id: fieldId, "aria-invalid": !!error, "aria-describedby": error || f.hint ? `${fieldId}-help` : undefined, ...register(f.name) };
        if (f.type === "checkbox") {
          return (
            <Fragment key={f.name}>
              {f.group && <h2 className="mt-4 border-t pt-4 text-lg font-bold text-heading">{f.group}</h2>}
              <Label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-primary" {...common} />{f.label}</Label>
            </Fragment>
          );
        }
        if (f.type === "radio") {
          return (
            <fieldset key={f.name} className="grid gap-2">
              <legend className="mb-1 text-sm font-semibold">{f.label}</legend>
              {f.options?.map((o) => (
                <label key={o.value} className="flex cursor-pointer gap-3 rounded-control border border-input p-3 has-checked:border-primary has-checked:bg-lime/20">
                  <input type="radio" value={o.value} className="mt-1 size-5 accent-primary" {...register(f.name)} />
                  <span><span className="block font-semibold">{o.label}</span>{o.hint && <span className="block text-sm text-muted-foreground">{o.hint}</span>}</span>
                </label>
              ))}
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            </fieldset>
          );
        }
        return (
          <Fragment key={f.name}>
          {f.group && <h2 className="mt-4 border-t pt-4 text-lg font-bold text-heading first:mt-0 first:border-t-0 first:pt-0">{f.group}</h2>}
          <div className="grid gap-1.5">
            <Label htmlFor={fieldId}>{f.label}{f.optional && <span className="font-normal text-muted-foreground"> (optional)</span>}</Label>
            {f.type === "select" ? (
              <select {...common} className={cn(box, "h-12")}>{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
            ) : f.type === "textarea" ? (
              <textarea {...common} rows={f.rows ?? 3} className={cn(box, "py-3")} />
            ) : f.type === "password" ? (
              <div className="relative">
                <Input {...common} type={shown[f.name] ? "text" : "password"} autoComplete={f.autoComplete} className="pr-14" />
                <button type="button" onClick={() => setShown({ ...shown, [f.name]: !shown[f.name] })} aria-label={`${shown[f.name] ? "Hide" : "Show"} ${f.label.toLowerCase()}`} className="absolute top-0.5 right-1 grid size-11 place-items-center">
                  {shown[f.name] ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
                </button>
              </div>
            ) : (
              <Input {...common} type={f.type ?? "text"} autoComplete={f.autoComplete} />
            )}
            {f.strength && <Strength control={control} name={f.name} />}
            {(error || f.hint) && <p id={`${fieldId}-help`} className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}>{error ?? f.hint}</p>}
          </div>
          </Fragment>
        );
      })}
      {result && <p role={result.ok ? "status" : "alert"} className={cn("rounded-control p-3 text-sm", result.ok ? "bg-lime/30" : "bg-destructive/10 text-destructive")}>{result.message}</p>}
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Please wait…" : submit}</Button>
    </form>
  );
}
