/**
 * Business Processes
 * Standard D365 F&O end-to-end business processes
 */

import { BusinessProcess } from '../types/settings';

export const businessProcesses: BusinessProcess[] = [
  {
    id: 'o2c',
    name: 'O2C',
    displayName: 'Order to Cash',
    description: 'End-to-end process from sales order creation through invoicing and cash collection. Includes pricing, credit management, fulfillment, and revenue recognition.',
    icon: 'ShoppingCart',
    color: '#0078D4',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'p2p',
    name: 'P2P',
    displayName: 'Procure to Pay',
    description: 'Complete procurement lifecycle from requisition through vendor payment. Covers sourcing, purchase orders, receiving, invoice matching, and disbursements.',
    icon: 'Receipt',
    color: '#107C10',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'r2r',
    name: 'R2R',
    displayName: 'Record to Report',
    description: 'Financial close and reporting process including journal entries, allocations, consolidations, and financial statement preparation.',
    icon: 'FileText',
    color: '#5C2D91',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'p2p-plan',
    name: 'P2P',
    displayName: 'Plan to Produce',
    description: 'Manufacturing planning and execution from demand forecasting through production scheduling, shop floor execution, and quality management.',
    icon: 'Factory',
    color: '#D83B01',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'i2d',
    name: 'I2D',
    displayName: 'Inventory to Deliver',
    description: 'Warehouse and logistics operations including inventory management, warehouse execution, transportation planning, and shipment tracking.',
    icon: 'Truck',
    color: '#008272',
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'a2d',
    name: 'A2D',
    displayName: 'Acquire to Dispose',
    description: 'Fixed asset lifecycle management from acquisition through depreciation, maintenance, revaluation, and disposal.',
    icon: 'Building',
    color: '#B4009E',
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'h2r',
    name: 'H2R',
    displayName: 'Hire to Retire',
    description: 'Human capital management including recruitment, onboarding, compensation, benefits, performance, and separation.',
    icon: 'Users',
    color: '#00B294',
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 'p2c',
    name: 'P2C',
    displayName: 'Project to Cash',
    description: 'Project-based business operations from project setup through time/expense tracking, billing, and revenue recognition.',
    icon: 'Briefcase',
    color: '#FFB900',
    isActive: true,
    sortOrder: 8,
  },
  {
    id: 's2s',
    name: 'S2S',
    displayName: 'Service to Satisfaction',
    description: 'Field service and customer service operations including work orders, scheduling, service delivery, and customer feedback.',
    icon: 'Wrench',
    color: '#E81123',
    isActive: true,
    sortOrder: 9,
  },
];

export function getProcessById(id: string): BusinessProcess | undefined {
  return businessProcesses.find((p) => p.id === id);
}

export function getProcessByName(name: string): BusinessProcess | undefined {
  return businessProcesses.find((p) => p.name.toUpperCase() === name.toUpperCase());
}

export function getActiveProcesses(): BusinessProcess[] {
  return businessProcesses.filter((p) => p.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
}
