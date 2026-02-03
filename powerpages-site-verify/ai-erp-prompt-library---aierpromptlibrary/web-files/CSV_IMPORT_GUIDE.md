# CSV Import/Export Guide

This guide explains how to use CSV files to manage roles and prompts in the ERP Agent Prompt Library.

## File Format

CSV files use **tab-separated values** (TSV format) for better handling of text content that may contain commas.

---

## Prompts CSV Format

### Template File

Download: `/templates/prompts_template.csv`

### Columns

| Column Name | Required | Description                                               | Example                                                 |
| ----------- | -------- | --------------------------------------------------------- | ------------------------------------------------------- |
| Role ID     | ✓        | Unique identifier for the role (must match existing role) | `accounts-payable-clerk`                                |
| Role Name   | ✓        | Display name of the role                                  | `Accounts Payable Clerk`                                |
| Prompt ID   | ✓        | Unique identifier for the prompt                          | `fin-101`                                               |
| Title       | ✓        | Short descriptive title for the prompt                    | `Purchase Order Trend`                                  |
| Text        | ✓        | Full prompt text to send to the AI                        | `What are the open purchase orders in company USMF?...` |
| Category    | ✓        | Category/grouping for the prompt                          | `Accounts Payable`                                      |
| Role        | ✓        | Role context for the prompt                               | `Accounts Payable Clerk / Finance`                      |

### Example

```tsv
Role ID	Role Name	Prompt ID	Title	Text	Category	Role
accounts-payable-clerk	Accounts Payable Clerk	fin-101	Purchase Order Trend	What are the open purchase orders in company USMF? Please highlight the trend and vendors of interest.	Accounts Payable	Accounts Payable Clerk / Finance
accounts-receivable-analyst	Accounts Receivable Analyst	fin-201	Customer Balance Inquiry	Show balance for customer account 1001 in company USMF.	Accounts Receivable	Accounts Receivable Analyst
```

---

## Roles CSV Format

### Template File

Download: `/templates/roles_template.csv`

### Columns

| Column Name | Required | Description                                | Example                                        |
| ----------- | -------- | ------------------------------------------ | ---------------------------------------------- |
| ID          | ✓        | Unique identifier (lowercase with hyphens) | `accounts-payable-clerk`                       |
| Name        | ✓        | Display name of the role                   | `Accounts Payable Clerk`                       |
| Description | ✓        | Brief description of the role's purpose    | `Day-to-day AP processing, vendor invoices...` |
| Icon        | ✓        | Icon name from available set               | `ReceiptMoney`                                 |
| Color       | ✓        | Hex color code for the role tile           | `#B8432F`                                      |
| Type        | ✓        | Role type: `role`, `process`, or `demo`    | `role`                                         |

### Available Icons

- **Finance:** `ReceiptMoney`, `MoneyHand`, `CreditCard`, `DataTrending`
- **Documents:** `DocumentText`, `FileText`, `BookOpen`
- **Operations:** `BoxMultiple`, `Warehouse`, `VehicleTruckProfile`, `ShoppingCart`
- **People:** `PersonAdd`, `PersonBoard`
- **Other:** `Flowchart`, `CalendarClock`, `CalendarAgenda`, `ShieldCheckmark`, `Warning`, `ClipboardTextEdit`

### Example

```tsv
ID	Name	Description	Icon	Color	Type
accounts-payable-clerk	Accounts Payable Clerk	Day-to-day AP processing, vendor invoices, and short-term cash outflow visibility.	ReceiptMoney	#B8432F	role
warehouse-manager	Warehouse Manager	Oversees warehouse operations, work execution, and inventory health.	BoxMultiple	#795548	role
order-to-cash	Order to Cash	End-to-end process from sales order creation to payment collection.	ShoppingCart	#0078D4	process
```

---

## How to Use

### Exporting Data

1. Navigate to **Admin Panel** (Settings button → Admin)
2. Select the tab you want to export (Roles or Prompts)
3. Click **"Export CSV"** button
4. File will download to your computer

### Importing Data

1. Navigate to **Admin Panel**
2. Prepare your CSV file following the format above
3. Click **"Import CSV"** button
4. Select your file
5. System will validate and import the data

### Creating from Template

1. In Admin Panel, click **"Download Template"**
2. Open the template in Excel, Google Sheets, or any text editor
3. Add your data following the example rows
4. Save as CSV (tab-separated)
5. Import the file

---

## Tips & Best Practices

### Excel Users

- When saving, choose "Text (Tab delimited) (\*.txt)" or "CSV UTF-8"
- Ensure text encoding is UTF-8 to preserve special characters

### Google Sheets Users

- File → Download → Tab-separated values (.tsv)
- Rename the .tsv file to .csv if needed

### Text Editors

- Use TAB character (`\t`) between columns
- Each row on a new line
- First row must be headers

### Data Validation

- **Role IDs** must be lowercase with hyphens (e.g., `my-role-name`)
- **Prompt IDs** should be unique and descriptive (e.g., `fin-101`)
- **Colors** must be valid hex codes (e.g., `#0078D4`)
- **Icons** must match available icon names exactly

### Long Text Content

- Prompts can contain multiple sentences
- Use proper punctuation and spacing
- Avoid using TAB characters within prompt text
- Line breaks within cells may cause import issues

---

## Troubleshooting

**Import fails:**

- Check that all required columns are present
- Verify column headers match exactly
- Ensure no extra tabs at the end of rows
- Check for special characters or encoding issues

**Missing icons:**

- Verify icon name matches the available icons list
- Icons are case-sensitive

**Colors not showing:**

- Ensure color codes start with `#`
- Use 6-digit hex codes (e.g., `#0078D4` not `#07D`)

---

## Sample Data

Complete sample files are included:

- `/public/templates/prompts_template.csv`
- `/public/templates/roles_template.csv`

You can use these as starting points for your own data.
