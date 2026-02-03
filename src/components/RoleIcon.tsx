import {
  Receipt,
  CreditCard,
  FileText,
  BarChart2,
  BookOpen,
  Building,
  Warehouse,
  Search,
  Truck,
  Calendar,
  Package,
  CheckCircle,
  AlertTriangle,
  ClipboardList,
  Presentation,
  UserPlus,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Box,
  ShieldCheck,
  AlertCircle,
  CalendarClock,
  LayoutGrid,
  LucideIcon,
} from "lucide-react";

interface RoleIconProps {
  icon: string;
  size?: number;
  color?: string;
}

const iconMap: Record<string, LucideIcon> = {
  Receipt: Receipt,
  ReceiptMoney: DollarSign,
  CreditCard: CreditCard,
  MoneyHand: DollarSign,
  Document: FileText,
  DocumentText: FileText,
  ChartBar: BarChart2,
  DataTrending: TrendingUp,
  Ledger: BookOpen,
  BookOpen: BookOpen,
  Building: Building,
  BuildingFactory: Building,
  Warehouse: Warehouse,
  BoxMultiple: Box,
  Box: Box,
  Search: Search,
  ClipboardTextEdit: ClipboardList,
  Truck: Truck,
  VehicleTruckProfile: Truck,
  Calendar: Calendar,
  CalendarClock: CalendarClock,
  CalendarAgenda: Calendar,
  Package: Package,
  CheckCircle: CheckCircle,
  ShieldCheckmark: ShieldCheck,
  Alert: AlertTriangle,
  Warning: AlertCircle,
  Planning: ClipboardList,
  Presentation: Presentation,
  Flowchart: LayoutGrid,
  PersonAdd: UserPlus,
  PersonBoard: UserPlus,
  ShoppingCart: ShoppingCart,
};

export function RoleIcon({ icon, size = 24, color }: RoleIconProps) {
  const IconComponent = iconMap[icon] || Receipt;
  return <IconComponent size={size} color={color} />;
}
