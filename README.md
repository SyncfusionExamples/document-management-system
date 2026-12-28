# Document Management System

It is an Angular document-management workspace built with Syncfusion EJ2 components. It combines a hierarchical folder explorer with a document table so users can browse folders, filter and inspect documents, upload local drafts, and download bundled sample files.

The application currently runs with local demo data only. It does not require a database or API service, and uploaded files and new draft records remain in browser memory for the current session.

## Application views

### Library

The Library is the primary workspace and is arranged as three connected panes:

- **Folder navigator**: a Syncfusion TreeGrid that shows the folder hierarchy.
- **Document list**: a Syncfusion Grid that shows documents in the selected folder branch.
- **Document details**: metadata and download actions for the selected document.

The header also provides global name search and a breadcrumb for the active folder path.

### Component map

The Components view documents the primary Syncfusion controls used by the application:

- `ejs-treegrid`
- `ejs-grid`

## Document workflow

- Search is applied to document names.
- Folder selection includes documents in descendant folders.
- Stage filters are derived from document status and recent/upload metadata:
  - uploaded draft files are shown as **Draft**
  - `Archived` documents are shown as **Archived**
  - `isRecent` documents are shown as **In review**
  - all remaining demo documents are shown as **Approved**

## Technology

- Angular 22 standalone application
- TypeScript 6
- Syncfusion EJ2 Angular Grid and TreeGrid
- Material 3 Syncfusion theme

## Getting started

### Prerequisites

- Node.js with npm
- A compatible Angular CLI environment

The repository includes npm dependencies and can be run with the Angular CLI.

### Install

```bash
npm install
```

### Start the development server

```bash
npm start
```

The application opens at:

```text
http://localhost:4200/document-management-system/
```

The configured `servePath` and `baseHref` keep the application under `/document-management-system`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Start the Angular development server |
| `npm run build` | Create the production build |

## Project structure

```text
src/
  app/
    app.ts                  # Application state and Grid/TreeGrid behavior
    app.html                # Library and component-map templates
    document-data.ts        # Demo folders and documents
    document-utils.ts       # Folder filtering and hierarchy helpers
    document-utils.spec.ts  # Utility unit tests
  assets/demo-documents/    # Downloadable sample files
  main.ts                   # Application bootstrap
  styles.css               # Application and component styles
angular.json               # Angular build and serve configuration
package.json               # Dependencies and npm scripts
```

## Syncfusion licensing

Licensed applications may register a Syncfusion license during bootstrap in [src/main.ts](src/main.ts). Keep production license values out of source control and load them from the deployment environment or the application's secret-management pattern.
