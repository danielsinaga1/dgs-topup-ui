export interface NavItem {
  id: string;
  section: string;
  icon: string;
  text: string;
  link?: string;
  isTree?: boolean;
  children?: NavItem[];
  badge?: {
    text: string;
    variant: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  };
  permissions?: string[];
}

const sidebarNav: NavItem[] = [
  {
    id: 'dashboard',
    link: "/admin",
    section: "dashboard",
    icon: "lucide:layout-dashboard",
    text: "Dashboard",
  },
  {
    id: 'products',
    section: "products",
    icon: "icon-park-outline:ad-product",
    text: "Products Management",
    isTree: true,
    children: [
      { 
        id: 'products-list',
        section: 'listProducts',
        icon: 'mdi:file-document', 
        link: "/admin/products",
        text: "List Products"
      },
      { 
        id: 'nominal-options',
        section: 'nominalOptions',
        icon: 'mdi:package-variant', 
        link: '/admin/products/nominal-options',
        text: "Nominal Options"
      }
    ]
  },
  {
    id: 'customers',
    section: "customers",
    icon: "ph:users-bold",  
    text: "Customers Management",
    isTree: true,
    children: [
      { 
        id: 'customers-list',
        section: 'listCustomers',
        icon: 'mdi:account', 
        link: "/admin/customers",
        text: "List Customers"
      },
      { 
        id: 'customers-vip',
        section: 'vipCustomers',
        icon: 'mdi:account-star', 
        link: '/admin/customers/vip',
        text: "VIP Customers",
        badge: {
          text: 'Premium',
          variant: 'warning'
        }
      }
    ]
  },
  {
    id: 'orders',
    link: "/admin/orders",
    section: "orders",
    icon: "icon-park-outline:transaction-order",
    text: "Orders",
  },
  {
    id: 'analytics',
    link: "/admin/analytics",
    section: "analytics",
    icon: "carbon:analytics",
    text: "Analytics",
  },
  {
    id: 'discount',
    link: "/admin/discount",
    section: "discount",
    icon: "nimbus:discount-circle",
    text: "Discount",
  },
  {
    id: 'inventory',
    link: "/admin/inventory",
    section: "inventory",
    icon: "ic:round-inventory",
    text: "Inventory",
  },
];

export default sidebarNav;