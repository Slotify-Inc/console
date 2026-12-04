import type { ReactNode } from "react";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: ReactNode;
  footer?: ReactNode;
};

export function StatCard({ label, value, footer }: StatCardProps) {
  return (
    <Card className="rounded-2xl max-sm:[--card-spacing:--spacing(3)]">
      <CardHeader>
        <CardDescription className="max-sm:text-xs max-sm:leading-snug">{label}</CardDescription>
        <CardTitle className="truncate font-mono text-2xl font-medium tracking-tight tabular-nums sm:text-3xl">
          {value}
        </CardTitle>
      </CardHeader>
      {footer && (
        <CardFooter className="mt-auto border-t bg-transparent py-3 text-sm text-muted-foreground max-sm:text-xs max-sm:leading-snug">
          {footer}
        </CardFooter>
      )}
    </Card>
  );
}
