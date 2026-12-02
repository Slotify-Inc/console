import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

type AccountSectionProps = {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
};

export function AccountSection({ title, description, action, children }: AccountSectionProps) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-medium">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          {action}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}
