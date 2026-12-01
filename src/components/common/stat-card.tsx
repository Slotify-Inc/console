import type { ReactNode } from "react";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: ReactNode;
  footer?: ReactNode;
};

export function StatCard({ label, value, footer }: StatCardProps) {
  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="truncate font-mono text-3xl font-medium tracking-tight tabular-nums">
          {value}
        </CardTitle>
      </CardHeader>
      {footer && (
        <CardFooter className="border-t bg-transparent py-3 text-sm text-muted-foreground">
          {footer}
        </CardFooter>
      )}
    </Card>
  );
}
