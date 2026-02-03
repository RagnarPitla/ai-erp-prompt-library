/**
 * Microsoft Prompts
 * Pre-built prompts from Microsoft for D365 F&O
 * These are read-only and can be customized by users (creates a customer copy)
 */

import { MicrosoftPrompt } from '../types/settings';

export const microsoftPrompts: MicrosoftPrompt[] = [
  // Accounts Payable Prompts
  {
    id: 'ms-ap-001',
    name: 'purchase-order-trend',
    title: 'Purchase Order Trend',
    promptText: 'What are the open purchase orders in company {ENTITY}? Please highlight the trend and vendors of interest.',
    category: 'Accounts Payable',
    processId: 'p2p',
    roleId: 'accounts-payable-clerk',
    tags: 'purchase orders,vendor,trend,AP',
    isActive: true,
    sortOrder: 1,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-ap-002',
    name: 'open-po-near-term',
    title: 'Open Purchase Orders with Near-Term Receipts',
    promptText: 'What are the open purchase orders in company {ENTITY} with requested receipt dates in the next 7 days?',
    category: 'Accounts Payable',
    processId: 'p2p',
    roleId: 'accounts-payable-clerk',
    tags: 'purchase orders,receipts,upcoming',
    isActive: true,
    sortOrder: 2,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-ap-003',
    name: 'unpaid-vendor-invoices',
    title: 'Unpaid Vendor Invoice Trend',
    promptText: 'What are unpaid vendor invoices in company {ENTITY}? Please highlight the trends and vendors of interest.',
    category: 'Accounts Payable',
    processId: 'p2p',
    roleId: 'accounts-payable-clerk',
    tags: 'vendor invoices,unpaid,trend,AP',
    isActive: true,
    sortOrder: 3,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-ap-004',
    name: 'vendor-payment-forecast',
    title: 'Vendor Payment Forecast',
    promptText: 'Show vendor payment forecast for the next 30 days in company {ENTITY}.',
    category: 'Accounts Payable',
    processId: 'p2p',
    roleId: 'accounts-payable-clerk',
    tags: 'vendor payments,forecast,cash flow',
    isActive: true,
    sortOrder: 4,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-ap-005',
    name: 'vendor-aging-analysis',
    title: 'Vendor Aging Analysis',
    promptText: 'Show vendor aging analysis for company {ENTITY} grouped by 30-day buckets.',
    category: 'Accounts Payable',
    processId: 'p2p',
    roleId: 'accounts-payable-clerk',
    tags: 'vendor aging,buckets,analysis',
    isActive: true,
    sortOrder: 5,
    version: '1.0',
    source: 'microsoft',
  },

  // Accounts Receivable Prompts
  {
    id: 'ms-ar-001',
    name: 'customer-balance-inquiry',
    title: 'Customer Balance Inquiry',
    promptText: 'Show balance for customer account {CUSTOMER_ID} in company {ENTITY}.',
    category: 'Accounts Receivable',
    processId: 'o2c',
    roleId: 'accounts-receivable-analyst',
    tags: 'customer balance,AR',
    isActive: true,
    sortOrder: 1,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-ar-002',
    name: 'customer-aging-report',
    title: 'Customer Aging Report',
    promptText: 'Generate customer aging report for company {ENTITY} as of today.',
    category: 'Accounts Receivable',
    processId: 'o2c',
    roleId: 'accounts-receivable-analyst',
    tags: 'customer aging,report,AR',
    isActive: true,
    sortOrder: 2,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-ar-003',
    name: 'customer-credit-limit',
    title: 'Customer Credit Limit Check',
    promptText: 'Check credit limit for customer account {CUSTOMER_ID} in company {ENTITY}.',
    category: 'Accounts Receivable',
    processId: 'o2c',
    roleId: 'accounts-receivable-analyst',
    tags: 'credit limit,customer,risk',
    isActive: true,
    sortOrder: 3,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-ar-004',
    name: 'top-overdue-invoices',
    title: 'Top Overdue Invoices',
    promptText: 'What are the top 10 overdue invoices for my customers in company {ENTITY}?',
    category: 'Accounts Receivable',
    processId: 'o2c',
    roleId: 'accounts-receivable-analyst',
    tags: 'overdue,invoices,collections',
    isActive: true,
    sortOrder: 4,
    version: '1.0',
    source: 'microsoft',
  },

  // General Ledger Prompts
  {
    id: 'ms-gl-001',
    name: 'trial-balance',
    title: 'Trial Balance Report',
    promptText: 'Generate trial balance for company {ENTITY} for the current fiscal period.',
    category: 'General Ledger',
    processId: 'r2r',
    roleId: 'general-ledger-accountant',
    tags: 'trial balance,GL,report',
    isActive: true,
    sortOrder: 1,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-gl-002',
    name: 'journal-entries-review',
    title: 'Pending Journal Entries',
    promptText: 'Show all pending journal entries awaiting approval in company {ENTITY}.',
    category: 'General Ledger',
    processId: 'r2r',
    roleId: 'general-ledger-accountant',
    tags: 'journal entries,pending,approval',
    isActive: true,
    sortOrder: 2,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-gl-003',
    name: 'intercompany-transactions',
    title: 'Intercompany Transactions',
    promptText: 'List intercompany transactions for company {ENTITY} in the current period.',
    category: 'General Ledger',
    processId: 'r2r',
    roleId: 'general-ledger-accountant',
    tags: 'intercompany,transactions,consolidation',
    isActive: true,
    sortOrder: 3,
    version: '1.0',
    source: 'microsoft',
  },

  // Inventory Management Prompts
  {
    id: 'ms-inv-001',
    name: 'inventory-availability',
    title: 'Inventory Availability Check',
    promptText: 'Check inventory availability for item {ITEM_ID} across all warehouses in company {ENTITY}.',
    category: 'Inventory Management',
    processId: 'i2d',
    roleId: 'inventory-manager',
    tags: 'inventory,availability,stock',
    isActive: true,
    sortOrder: 1,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-inv-002',
    name: 'low-stock-items',
    title: 'Low Stock Items',
    promptText: 'What items are below minimum stock levels in company {ENTITY}?',
    category: 'Inventory Management',
    processId: 'i2d',
    roleId: 'inventory-manager',
    tags: 'low stock,reorder,minimum',
    isActive: true,
    sortOrder: 2,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-inv-003',
    name: 'inventory-turnover',
    title: 'Inventory Turnover Analysis',
    promptText: 'Calculate inventory turnover ratio for the past 12 months in company {ENTITY}.',
    category: 'Inventory Management',
    processId: 'i2d',
    roleId: 'inventory-manager',
    tags: 'turnover,analysis,KPI',
    isActive: true,
    sortOrder: 3,
    version: '1.0',
    source: 'microsoft',
  },

  // Sales Order Prompts
  {
    id: 'ms-so-001',
    name: 'sales-order-status',
    title: 'Sales Order Status Check',
    promptText: 'What is the status of sales order {ORDER_ID} in company {ENTITY}?',
    category: 'Sales Orders',
    processId: 'o2c',
    roleId: 'billing-invoicing-analyst',
    tags: 'sales order,status,O2C',
    isActive: true,
    sortOrder: 1,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-so-002',
    name: 'shipped-not-invoiced',
    title: 'Shipped Not Invoiced',
    promptText: 'Retrieve all sales orders shipped but not invoiced for company {ENTITY}.',
    category: 'Sales Orders',
    processId: 'o2c',
    roleId: 'billing-invoicing-analyst',
    tags: 'shipped,not invoiced,billing',
    isActive: true,
    sortOrder: 2,
    version: '1.0',
    source: 'microsoft',
  },

  // Fixed Assets Prompts
  {
    id: 'ms-fa-001',
    name: 'depreciation-forecast',
    title: 'Depreciation Forecast',
    promptText: 'Show depreciation forecast for the next 12 months in company {ENTITY}.',
    category: 'Fixed Assets',
    processId: 'a2d',
    roleId: 'fixed-asset-accountant',
    tags: 'depreciation,forecast,assets',
    isActive: true,
    sortOrder: 1,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-fa-002',
    name: 'asset-acquisitions',
    title: 'Recent Asset Acquisitions',
    promptText: 'List all fixed assets acquired in the current fiscal year for company {ENTITY}.',
    category: 'Fixed Assets',
    processId: 'a2d',
    roleId: 'fixed-asset-accountant',
    tags: 'acquisitions,assets,capital',
    isActive: true,
    sortOrder: 2,
    version: '1.0',
    source: 'microsoft',
  },

  // Production Prompts
  {
    id: 'ms-prod-001',
    name: 'production-orders-status',
    title: 'Production Orders Status',
    promptText: 'Show all active production orders and their status in company {ENTITY}.',
    category: 'Production',
    processId: 'p2p-plan',
    roleId: 'planner',
    tags: 'production orders,manufacturing,status',
    isActive: true,
    sortOrder: 1,
    version: '1.0',
    source: 'microsoft',
  },
  {
    id: 'ms-prod-002',
    name: 'capacity-utilization',
    title: 'Capacity Utilization',
    promptText: 'What is the current capacity utilization across production resources in company {ENTITY}?',
    category: 'Production',
    processId: 'p2p-plan',
    roleId: 'planner',
    tags: 'capacity,utilization,resources',
    isActive: true,
    sortOrder: 2,
    version: '1.0',
    source: 'microsoft',
  },
];

export function getMicrosoftPromptsByRole(roleId: string): MicrosoftPrompt[] {
  return microsoftPrompts.filter((p) => p.roleId === roleId && p.isActive);
}

export function getMicrosoftPromptsByProcess(processId: string): MicrosoftPrompt[] {
  return microsoftPrompts.filter((p) => p.processId === processId && p.isActive);
}

export function getMicrosoftPromptsByCategory(category: string): MicrosoftPrompt[] {
  return microsoftPrompts.filter((p) => p.category === category && p.isActive);
}

export function getMicrosoftPromptById(id: string): MicrosoftPrompt | undefined {
  return microsoftPrompts.find((p) => p.id === id);
}

export function searchMicrosoftPrompts(searchText: string): MicrosoftPrompt[] {
  const lowerSearch = searchText.toLowerCase();
  return microsoftPrompts.filter(
    (p) =>
      p.isActive &&
      (p.title.toLowerCase().includes(lowerSearch) ||
        p.promptText.toLowerCase().includes(lowerSearch) ||
        p.category.toLowerCase().includes(lowerSearch) ||
        p.tags?.toLowerCase().includes(lowerSearch))
  );
}
