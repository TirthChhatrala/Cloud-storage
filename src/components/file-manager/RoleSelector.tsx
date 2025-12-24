import { User, Edit3, Eye, Crown } from 'lucide-react';
import { UserRole } from '@/types/fileSystem';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const roleConfig: Record<UserRole, { label: string; icon: typeof User; color: string }> = {
  owner: { label: 'Owner', icon: Crown, color: 'text-amber-500' },
  editor: { label: 'Editor', icon: Edit3, color: 'text-blue-500' },
  viewer: { label: 'Viewer', icon: Eye, color: 'text-muted-foreground' },
};

export function RoleSelector() {
  const { state, setUserRole } = useFileManagerContext();
  const currentRole = roleConfig[state.userRole];
  const CurrentIcon = currentRole.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <CurrentIcon size={16} className={currentRole.color} />
          <span className="hidden sm:inline">{currentRole.label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <div className="px-2 py-1.5 text-xs text-muted-foreground">
          Switch role (demo)
        </div>
        {(Object.entries(roleConfig) as [UserRole, typeof roleConfig.owner][]).map(([role, config]) => (
          <DropdownMenuItem
            key={role}
            onClick={() => setUserRole(role)}
            className={cn(
              state.userRole === role && 'bg-accent font-medium'
            )}
          >
            <config.icon size={16} className={cn('mr-2', config.color)} />
            {config.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}