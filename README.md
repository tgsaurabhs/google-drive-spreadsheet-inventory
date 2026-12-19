# Google Drive Spreadsheet Inventory

Maintain a searchable inventory of Google Sheets and spreadsheet files using Google Apps Script. Categories are inferred from filenames and colored automatically. The script uses an existing `Drive Inventory` tab and leaves original Drive files unchanged.

## Installation

1. Open your Google spreadsheet and ensure it contains a tab named `Drive Inventory` with columns A–F reserved for the inventory.
2. Open **Extensions → Apps Script** and paste `Code.gs` into the editor.
3. Save and run `setupInventory`. Review and approve the requested Google permissions.
4. The worker runs every five minutes while a scan is pending. A new scan starts daily.

## Customization

Edit `RULES` to add category names and keywords. Run `refreshCategories` to reclassify existing rows. This replaces manual category choices. Categories typed into column F receive a generated color immediately. Daily scans preserve existing category choices.

Run `startInventory` to request a scan. Run `formatInventory` to reapply formatting. Use the filter on the header row to browse categories.

## Notes

The script updates inventory columns A–F. Files no longer accessible remain listed until their rows are removed. Google Apps Script quotas and Drive access determine scan speed and coverage. The code has not been run against a live Google account.
