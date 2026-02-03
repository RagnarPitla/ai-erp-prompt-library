/**
 * Dataverse Table Configuration
 *
 * These are the logical names of your Dataverse tables.
 * To find the correct name: Open the table in Power Apps → Properties → Name (not Display Name)
 *
 * Tables created with publisher prefix "aierp" will have names like:
 * - aierp_tablename (without spaces/underscores in logical name)
 */

export const TABLE_NAMES = {
  // Process_promptLibrary table
  PROCESS: 'aierp_enterpriseprocesses',

  // Microsoft_promptLibrary table
  MICROSOFT_PROMPT: 'aierp_microsoftprompts',

  // Customer_promptLibrary table
  CUSTOMER_PROMPT: 'aierp_customerprompts',

  // Legal Entity_promptLibrary table
  LEGAL_ENTITY: 'aierp_legalentities',
} as const;

/**
 * Field name mapping for each table
 * Dataverse generates field names based on column headers from Excel import
 */
export const FIELD_NAMES = {
  PROCESS: {
    id: 'aierp_enterpriseprocessid',
    name: 'aierp_name',
    displayName: 'aierp_displayname',
    description: 'aierp_description',
    icon: 'aierp_icon',
    color: 'aierp_color',
    isActive: 'aierp_isactive',
    sortOrder: 'aierp_sortorder',
  },
  MICROSOFT_PROMPT: {
    id: 'aierp_microsoftpromptid',
    name: 'aierp_name',
    title: 'aierp_title',
    promptText: 'aierp_prompttext',
    category: 'aierp_category',
    processId: '_aierp_process_value', // Lookup field
    tags: 'aierp_tags',
    isActive: 'aierp_isactive',
    sortOrder: 'aierp_sortorder',
    version: 'aierp_version',
    source: 'aierp_source',
  },
  CUSTOMER_PROMPT: {
    id: 'aierp_customerpromptid',
    name: 'aierp_name',
    title: 'aierp_title',
    promptText: 'aierp_prompttext',
    category: 'aierp_category',
    processId: '_aierp_process_value', // Lookup field
    basedOnMsPromptId: '_aierp_basedonmsprompt_value', // Lookup field
    isShared: 'aierp_isshared',
    tags: 'aierp_tags',
    isActive: 'aierp_isactive',
    sortOrder: 'aierp_sortorder',
  },
  LEGAL_ENTITY: {
    id: 'aierp_legalentityid',
    code: 'aierp_code',
    name: 'aierp_name',
    source: 'aierp_source',
    lastSynced: 'aierp_lastsynced',
    isActive: 'aierp_isactive',
  },
} as const;
