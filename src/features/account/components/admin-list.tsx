import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { User } from "@/features/auth/types/auth.types";

export function AdminList({
  admins,
  currentUserId,
}: {
  admins: readonly User[];
  currentUserId: string;
}) {
  return (
    <ul className="flex flex-col divide-y rounded-xl border">
      {admins.map((admin) => (
        <li key={admin.id} className="flex items-center gap-3 px-4 py-3">
          <Avatar className="size-8 rounded-lg">
            <AvatarFallback className="rounded-lg">
              {`${admin.firstName.charAt(0)}${admin.lastName.charAt(0)}`.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 flex-1 text-sm leading-tight">
            <span className="truncate font-medium">
              {admin.firstName} {admin.lastName}
            </span>
            <span className="truncate text-xs text-muted-foreground">{admin.email}</span>
          </div>
          {admin.id === currentUserId && <Badge variant="secondary">Vous</Badge>}
          <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
            {admin.phoneNumber}
          </span>
        </li>
      ))}
    </ul>
  );
}
