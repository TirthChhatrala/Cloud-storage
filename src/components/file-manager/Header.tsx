import { HardDrive, Menu } from 'lucide-react';
import { RoleSelector } from './RoleSelector';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

export function Header({ onToggleSidebar, sidebarOpen }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 h-14 border-b bg-background">
      <div className="flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onToggleSidebar}
          className="lg:hidden"
        >
          <Menu size={20} />
        </Button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <HardDrive size={18} className="text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold hidden sm:block">Drive</span>
        </div>
      </div>

      <RoleSelector />
    </header>
  );
}