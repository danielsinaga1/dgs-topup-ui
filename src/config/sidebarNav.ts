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
  {
    id: 'paymentMethods',
    link: "/admin/payment-methods",
    section: "paymentMethods",
    icon: "solar:card-bold",
    text: "Payment Methods",
  },
  {
    id: 'banners',
    link: "/admin/banners",
    section: "banners",
    icon: "solar:gallery-wide-bold",
    text: "Banners & Promo",
  },
  {
    id: 'reports',
    link: "/admin/reports",
    section: "reports",
    icon: "solar:document-text-bold",
    text: "Reports",
  },
  {
    id: 'notifications',
    link: "/admin/notifications",
    section: "notifications",
    icon: "solar:bell-bold",
    text: "Notifications",
  },
  {
    id: 'rbac',
    section: "rbac",
    icon: "mdi:shield-account",
    text: "Access Control",
    isTree: true,
    children: [
      {
        id: 'rbac-roles',
        section: 'rbacRoles',
        icon: 'mdi:account-key',
        link: '/admin/rbac/roles',
        text: 'Roles',
      },
      {
        id: 'rbac-permissions',
        section: 'rbacPermissions',
        icon: 'mdi:shield-key',
        link: '/admin/rbac/permissions',
        text: 'Permissions',
      },
    ],
  },
  {
    id: 'settings',
    link: "/admin/settings",
    section: "settings",
    icon: "solar:settings-bold",
    text: "Settings",
  },
];

export default sidebarNav;