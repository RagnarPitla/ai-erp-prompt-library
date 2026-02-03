/**
 * Demo Legal Entities
 * Used when demo mode is enabled or MCP connection is unavailable
 */

import { LegalEntity } from '../types/settings';

export const demoEntities: LegalEntity[] = [
  {
    id: 'usmf',
    code: 'USMF',
    name: 'Contoso Entertainment System USA',
    source: 'demo',
    isActive: true,
  },
  {
    id: 'cnmf',
    code: 'CNMF',
    name: 'Contoso Entertainment China',
    source: 'demo',
    isActive: true,
  },
];

export function getDemoEntityByCode(code: string): LegalEntity | undefined {
  return demoEntities.find((e) => e.code.toUpperCase() === code.toUpperCase());
}

export function getDefaultDemoEntity(): LegalEntity {
  return demoEntities[0]; // USMF
}
