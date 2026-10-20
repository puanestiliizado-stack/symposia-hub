import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChangePasswordButton } from "@/components/admin/ChangePasswordButton";

interface AdminHeaderProps {
  userEmail: string;
  onMenuClick: () => void;
}

export function AdminHeader({ userEmail, onMenuClick }: AdminHeaderProps) {
  return (
    <>
      <header className="bg-background border-b px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick}>
            <Menu className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold text-lg">Painel Administrativo</h1>
        </div>
        <div className="flex items-center gap-2">
          <ChangePasswordButton compact />
          <span className="text-sm text-muted-foreground hidden sm:block">{userEmail}</span>
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-primary text-sm font-medium">{userEmail.charAt(0).toUpperCase()}</span>
          </div>
        </div>
      </header>

    </>
  );
}