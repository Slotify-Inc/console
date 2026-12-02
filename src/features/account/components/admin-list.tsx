import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { User } from "@/features/auth/types/auth.types";

type AdminListProps = {
  admins: readonly User[];
  currentUserId: string;
  onEdit: (admin: User) => void;
  onDelete: (admin: User) => void;
};

export function AdminList({ admins, currentUserId, onEdit, onDelete }: AdminListProps) {
  return (
    <ul className="flex flex-col divide-y rounded-xl border">
      {admins.map((admin) => {
        const name = `${admin.firstName} ${admin.lastName}`;
        return (
          <li key={admin.id} className="flex items-center gap-3 py-2 pr-2 pl-4">
            <Avatar className="size-8 rounded-lg">
              <AvatarFallback className="rounded-lg">
                {`${admin.firstName.charAt(0)}${admin.lastName.charAt(0)}`.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 text-sm leading-tight">
              <span className="truncate font-medium">{name}</span>
              <span className="truncate text-xs text-muted-foreground">{admin.email}</span>
            </div>
            {admin.id === currentUserId && <Badge variant="secondary">Vous</Badge>}
            <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
              {admin.phoneNumber}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon-sm" aria-label={`Actions pour ${name}`}>
                    <EllipsisIcon />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-auto">
                <DropdownMenuItem onClick={() => onEdit(admin)}>
                  <PencilIcon />
                  Modifier
                </DropdownMenuItem>
                {admin.id !== currentUserId && (
                  <DropdownMenuItem variant="destructive" onClick={() => onDelete(admin)}>
                    <Trash2Icon />
                    Supprimer
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        );
      })}
    </ul>
  );
}
