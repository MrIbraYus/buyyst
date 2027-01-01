import { Card } from "@/components/ui/card";

export function AuthPanel({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 pt-8">
      <h1 className="text-2xl font-bold text-heading">{title}</h1>
      {intro && <p className="mt-2 text-muted-foreground">{intro}</p>}
      <Card className="mt-5">{children}</Card>
    </div>
  );
}
