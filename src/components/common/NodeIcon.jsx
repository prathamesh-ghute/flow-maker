import React from 'react';
import {
  Box,
  ExternalLink,
  FileText,
  FolderTree,
  GitBranch,
  Home,
  LayoutDashboard,
  LogIn,
  Package,
  PanelTop,
  Server,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';

const ICON_MAP = {
  Home,
  FileText,
  Sparkles,
  LogIn,
  UserPlus,
  LayoutDashboard,
  ShieldCheck,
  User,
  Package,
  FolderTree,
  ShoppingCart,
  PanelTop,
  ExternalLink,
  GitBranch,
  Server,
  Box,
};

export function NodeIcon({ name, className = 'w-4 h-4', style }) {
  const IconComponent = ICON_MAP[name] || Box;
  return <IconComponent className={className} style={style} />;
}
