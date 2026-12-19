<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:17365D,50:2563EB,100:14B8A6&height=190&section=header&text=Spreadsheet%20Inventory&fontSize=40&fontColor=ffffff&fontAlignY=36&desc=Google%20Drive%20%7C%20Apps%20Script&descAlignY=58" alt="Spreadsheet Inventory banner" />

# 📊 Google Drive Spreadsheet Inventory

**Your spreadsheets, organized in one searchable Google Sheet.**

![Platform](https://img.shields.io/badge/Platform-Google%20Drive-4285F4?style=for-the-badge&logo=googledrive&logoColor=white)
![Language](https://img.shields.io/badge/Language-Apps%20Script-0F9D58?style=for-the-badge&logo=googleappsscript&logoColor=white)
![Refresh](https://img.shields.io/badge/Refresh-Daily-7C3AED?style=for-the-badge)
![Categories](https://img.shields.io/badge/Categories-Dynamic-F59E0B?style=for-the-badge)

</div>

## ✨ Features

| Feature | What you get |
| :--- | :--- |
| 📁 **Drive inventory** | Google Sheets, Excel, CSV, TSV and ODS files accessible to your account |
| 🏷️ **Filename categorization** | Keyword rules assign categories to newly discovered files |
| 🎨 **Dynamic colors** | Every category gets a consistent color, including categories you add later |
| 🔗 **Quick access** | Click **Open file** to visit the original spreadsheet |
| 🔎 **Search and filter** | Use Google Sheets search and header filters to find files |
| 🔄 **Scheduled refresh** | Daily scans resume in five-minute worker intervals |
| ✏️ **Manual categories** | Edit column F to override a category. Daily scans preserve existing selections |

## 🚀 Quick start

1. Open a Google spreadsheet and ensure it has a tab named **Drive Inventory**. Reserve columns **A–F** for inventory data.
2. Select **Extensions → Apps Script**.
3. Copy [Code.gs](./Code.gs) into the editor and save.
4. Run `setupInventory` and review the Google authorization prompt.
5. Wait for the scheduled worker to populate the inventory. Large scans may take multiple executions.

> **Before running** — The script writes to columns A–F and creates time-based triggers. It creates no tabs and leaves original Drive files unchanged.

## 🧭 Inventory layout

| Column | Field | Purpose |
| :---: | :--- | :--- |
| A | File name | Search by spreadsheet name |
| B | Type | Google Sheets or file extension |
| C | Last modified | Most recent modification date |
| D | Open file | Clickable link to the source |
| E | File ID | Hidden identifier used to match existing files |
| F | Category | Editable, color-coded category |

## 🎨 Add your own categories

Add entries inside the `RULES` array in **Code.gs**.

```javascript
['Legal', ['legal', 'contract', 'compliance']],
['Engineering', ['engineering', 'development', 'technical']],
```

The first matching rule wins. Run `refreshCategories` to apply the rules to existing rows.

> **Caution** — `refreshCategories` replaces manual category selections. New category names typed into column F receive a color automatically.

## 🛠️ Useful functions

| Function | When to run |
| :--- | :--- |
| `setupInventory` | Once to configure automation |
| `startInventory` | Request a new scan |
| `inventoryWorker` | Process a pending scan |
| `formatInventory` | Reapply formatting |
| `refreshCategories` | Reclassify rows after changing rules |

## 📦 Project files

- [Code.gs](./Code.gs) — Inventory, categorization and formatting
- [appsscript.json](./appsscript.json) — Apps Script manifest
- [README.md](./README.md) — Installation and usage guide

## 📝 Notes

Drive access and Apps Script quotas affect scan coverage and speed. Files removed or made inaccessible remain listed until their rows are removed. The script has not been tested against a live Google account.

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:14B8A6,50:2563EB,100:17365D&height=100&section=footer" alt="" />
</div>
