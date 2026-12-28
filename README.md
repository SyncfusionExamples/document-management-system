# DocSpace

DocSpace is a document management system built with Angular and Syncfusion EJ2 components. It organizes and presents documents through two main data views:

- **Grid** - displays documents in a searchable, sortable, filterable table with selection, paging, and document actions.
- **TreeGrid** - organizes folders hierarchically and shows file counts and aggregate folder sizes.

The application uses local demo data and session-local draft uploads. It does not require a backend or database.

## Run the application

```bash
npm install
npm start
```

Open `http://localhost:4200/document-management-system/` in your browser.

## Features

- Browse folders and documents.
- Search, filter, sort, page, and select documents in the Grid.
- Navigate hierarchical folders in the TreeGrid.
- Upload draft documents for the current browser session.
- View document metadata and download demo files.
- Review the components used by the application in the Component map.

Uploads, review decisions, and access updates remain local to the current session. Document preview/viewer screens are not included.

A Syncfusion license key can be registered in `src/main.ts` for licensed builds.

## Validate

```bash
npm test -- --watch=false
npm run build
```

The production build is written to `dist/docspace/`.
