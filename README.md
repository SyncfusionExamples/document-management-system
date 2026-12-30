# Document Management System

It is an Angular document-management workspace built with Syncfusion EJ2 components. Users can browse a hierarchical folder tree, filter and inspect documents, upload local drafts, and download or open files in Syncfusion viewers and editors.

The application uses local demo data. It does not require a database. Uploaded files and draft records remain in browser memory for the current session. Syncfusion Document Editor and Spreadsheet features use their configured services where needed.

## Application views

### Library

The Library is the primary workspace and is arranged as three connected panes:

- **Folder navigator**: a Syncfusion TreeGrid that shows the folder hierarchy.
- **Document list**: a Syncfusion Grid that shows documents in the selected folder branch.
- **Document details**: metadata, a **View file** action, and a download action for the selected document.

The header also provides global name search and a breadcrumb for the active folder path. Opening a document selects its viewer or editor by file type:

- `.docx` and `.txt` open in Syncfusion Document Editor.
- `.pdf` opens in Syncfusion PDF Viewer.
- `.xlsx` opens in Syncfusion Spreadsheet.
- `.png` opens in Syncfusion Image Editor.

The sample assets are under `src/assets/demo-documents/`. PDF Viewer uses the Syncfusion PDFium resources from its configured CDN URL. Spreadsheet uses configured open and save service URLs.

### Component map

The Components view lists the Syncfusion controls used by the application:

- `ejs-treegrid` for folder navigation.
- `ejs-grid` for the document list.
- `ejs-uploader` and `ejs-chiplist` for uploads and stage filters.
- `ejs-breadcrumb`, `ejs-toast`, and Syncfusion Button for navigation, feedback, and document actions.
- `ejs-documenteditorcontainer` for Word and text files.
- `ejs-pdfviewer` for PDF files.
- `ejs-spreadsheet` for Excel files.
- `ejs-imageeditor` for PNG files.

## Document workflow

- Search is applied to document names.
- Folder selection includes documents in descendant folders.
- Stage filters are derived from document status and recent/upload metadata:
  - uploaded draft files are shown as **Draft**
  - `Archived` documents are shown as **Archived**
  - `isRecent` documents are shown as **In review**
  - all remaining demo documents are shown as **Approved**

## Technology

- Angular 22 standalone application.
- TypeScript 6.
- Syncfusion EJ2 Angular Grid and TreeGrid.
- Syncfusion EJ2 Angular Document Editor, PDF Viewer, Spreadsheet, and Image Editor.
- Syncfusion Material 3 theme.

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
| `npm test -- --watch=false` | Run unit tests once |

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
