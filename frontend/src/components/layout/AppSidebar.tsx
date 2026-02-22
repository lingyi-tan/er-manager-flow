import { LayoutDashboard, List, Kanban, Users, Search } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';

const navItems = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'List View', url: '/list', icon: List },
  { title: 'Kanban Board', url: '/kanban', icon: Kanban },
  { title: 'Team Capacity', url: '/capacity', icon: Users },
  { title: 'ER Explorer', url: '/ers', icon: Search },
];

export function AppSidebar() {
  return (
    <Sidebar>
      <div className="p-5 border-b border-sidebar-border">
        <h2 className="text-base font-bold text-foreground tracking-tight">ER Manager</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Expert Request Tracker</p>
      </div>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/'}
                      className="hover:bg-sidebar-accent/50"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
