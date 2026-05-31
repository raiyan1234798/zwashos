/* ── User roles ── */
export type UserRole = 'admin' | 'user';

/* ── All granular permissions ── */
export type Permission =
  | 'view_dashboard'
  | 'view_crm'
  | 'view_clients'
  | 'view_projects'
  | 'view_calendar'
  | 'view_chat'
  | 'view_finance'
  | 'view_wiki'
  | 'view_support'
  | 'view_settings'
  | 'create_leads'
  | 'edit_leads'
  | 'delete_leads'
  | 'create_clients'
  | 'edit_clients'
  | 'create_projects'
  | 'edit_projects'
  | 'create_meetings'
  | 'create_invoices'
  | 'manage_users';

/* ── Default permissions by role ── */
export const DEFAULT_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'view_dashboard','view_crm','view_clients','view_projects',
    'view_calendar','view_chat','view_finance','view_wiki',
    'view_support','view_settings',
    'create_leads','edit_leads','delete_leads',
    'create_clients','edit_clients',
    'create_projects','edit_projects',
    'create_meetings','create_invoices','manage_users',
  ],
  user: [
    'view_dashboard','view_crm','view_clients','view_projects',
    'view_calendar','view_chat','view_wiki','view_support',
    'create_leads','edit_leads','create_meetings',
  ],
};

/* ── User profile stored in Firestore ── */
export interface UserProfile {
  uid:         string;
  email:       string;
  displayName: string;
  photoURL:    string;
  role:        UserRole;
  permissions: Permission[];
  approved:    boolean;
  createdAt:   string;
  updatedAt:   string;
}

/* ── Permission labels for UI ── */
export const PERMISSION_LABELS: Record<Permission, string> = {
  view_dashboard:   'View Dashboard',
  view_crm:         'View CRM & Leads',
  view_clients:     'View Clients',
  view_projects:    'View Projects',
  view_calendar:    'View Calendar',
  view_chat:        'View Team Chat',
  view_finance:     'View Finance & BI',
  view_wiki:        'View Knowledge Hub',
  view_support:     'View Support',
  view_settings:    'View Settings',
  create_leads:     'Create Leads',
  edit_leads:       'Edit/Move Leads',
  delete_leads:     'Delete Leads',
  create_clients:   'Create Clients',
  edit_clients:     'Edit Clients',
  create_projects:  'Create Projects',
  edit_projects:    'Edit Projects',
  create_meetings:  'Create Meetings',
  create_invoices:  'Create Invoices',
  manage_users:     'Manage Users',
};

/* ── Permission groups for UI display ── */
export const PERMISSION_GROUPS = [
  {
    label: 'Page Access',
    perms: [
      'view_dashboard','view_crm','view_clients','view_projects',
      'view_calendar','view_chat','view_finance','view_wiki',
      'view_support','view_settings',
    ] as Permission[],
  },
  {
    label: 'Actions',
    perms: [
      'create_leads','edit_leads','delete_leads',
      'create_clients','edit_clients',
      'create_projects','edit_projects',
      'create_meetings','create_invoices','manage_users',
    ] as Permission[],
  },
];
