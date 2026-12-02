# Backup: UI before the "colourful polish" step (2 Dec 2026)

This copy has the Next.js fixes (Suspense, CSS reveals, sidebar, favicon) but the
original, mostly monochrome terracotta UI. `node_modules` and `.next` are not included.

Restore the UI files:
  cp -R web-backup-ui-v1/app web-backup-ui-v1/components web-backup-ui-v1/lib web/
(Keep web/content if you want the newer questions and Architect topics.)

Or run the backup on its own:
  cd web-backup-ui-v1 && npm install && npm run dev
