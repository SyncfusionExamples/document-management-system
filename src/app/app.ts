import { CommonModule } from '@angular/common';
import {
  Component,
  signal,
  ViewChild,
} from '@angular/core';
import {
  ButtonModule,
  ChipListModule,
} from '@syncfusion/ej2-angular-buttons';
import {
  FilterService,
  GridComponent,
  GridModule,
  PageService,
  SelectionService,
  SortService,
} from '@syncfusion/ej2-angular-grids';
import {
  UploaderComponent,
  UploaderModule,
} from '@syncfusion/ej2-angular-inputs';
import { BreadcrumbModule } from '@syncfusion/ej2-angular-navigations';
import {
  DocumentEditorContainerComponent,
  DocumentEditorContainerModule,
  ToolbarService,
} from '@syncfusion/ej2-angular-documenteditor';
import {
  ToastComponent,
  ToastModule,
} from '@syncfusion/ej2-angular-notifications';
import {
  AnnotationService,
  BookmarkViewService,
  FormDesignerService,
  FormFieldsService,
  LinkAnnotationService,
  MagnificationService,
  NavigationService,
  PdfViewerComponent,
  PdfViewerModule,
  PrintService,
  TextSearchService,
  TextSelectionService,
  ThumbnailViewService,
  ToolbarService as PdfToolbarService,
} from '@syncfusion/ej2-angular-pdfviewer';
import {
  SpreadsheetComponent,
  SpreadsheetModule,
} from '@syncfusion/ej2-angular-spreadsheet';
import {
  ImageEditorComponent,
  ImageEditorModule,
} from '@syncfusion/ej2-angular-image-editor';
import { TreeGridModule } from '@syncfusion/ej2-angular-treegrid';
import {
  DEMO_ASSET_BY_EXTENSION,
  DEMO_DOCUMENTS,
  DOCUMENT_FOLDERS,
  DocumentExtension,
  DocumentRecord,
  Folder,
} from './document-data';
import {
  filterDocuments,
} from './document-utils';

type AppView = 'library' | 'components';
type DocumentStage = 'Draft' | 'In review' | 'Approved' | 'Archived';
type StageFilter = 'All' | DocumentStage;

interface FolderTreeRow extends Folder {
  hasChildren: boolean;
  fileCount: number;
  sizeBytes: number;
  expanded: boolean;
}

interface UploadFileInfo {
  name: string;
  size: number;
  rawFile?: File;
}

interface UploaderSelectionEvent {
  filesData?: UploadFileInfo[];
}

const STAGE_OPTIONS: StageFilter[] = [
  'All',
  'Draft',
  'In review',
  'Approved',
  'Archived',
];

@Component({
  imports: [
    BreadcrumbModule,
    ButtonModule,
    ChipListModule,
    CommonModule,
    DocumentEditorContainerModule,
    PdfViewerModule,
    SpreadsheetModule,
    ImageEditorModule,
    GridModule,
    ToastModule,
    TreeGridModule,
    UploaderModule,
  ],
  providers: [
    AnnotationService,
    BookmarkViewService,
    FilterService,
    FormDesignerService,
    FormFieldsService,
    LinkAnnotationService,
    MagnificationService,
    NavigationService,
    PageService,
    PdfToolbarService,
    PrintService,
    SelectionService,
    SortService,
    TextSearchService,
    TextSelectionService,
    ThumbnailViewService,
    ToolbarService,
  ],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly documents = DEMO_DOCUMENTS;
  protected readonly folders = DOCUMENT_FOLDERS;
  protected readonly stageOptions = STAGE_OPTIONS;
  protected readonly pageSettings = { pageSize: 8, pageCount: 5 };
  protected readonly folderSelectionSettings = { type: 'Single', mode: 'Row' };
  protected readonly componentMap = [
    {
      area: 'Folder navigation',
      component: 'TreeGrid',
      features: 'Expandable folders with file counts, aggregate sizes and selection',
    },
    {
      area: 'Document list',
      component: 'Grid',
      features: 'Checkbox selection, filtering, sorting, search and paging',
    },
    {
      area: 'Upload and stage filters',
      component: 'Uploader + ChipList',
      features: 'Local draft intake and one-tap stage filtering',
    },
    {
      area: 'Path, feedback and row actions',
      component: 'Breadcrumb + Toast + Button',
      features: 'Folder path, operation messages, file viewing and document downloads',
    },
    {
      area: 'Word and text editing',
      component: 'DocumentEditorContainer',
      features: 'Client-side DOCX and TXT viewing and editing with toolbar',
    },
    {
      area: 'PDF viewing',
      component: 'PdfViewer',
      features: 'Standalone PDF rendering with toolbar, search, annotations and print',
    },
    {
      area: 'Spreadsheet editing',
      component: 'Spreadsheet',
      features: 'Excel (.xlsx) viewing and editing with ribbon, open and save support',
    },
    {
      area: 'Image editing',
      component: 'ImageEditor',
      features: 'PNG viewing, cropping, annotations, transforms and filters',
    },
  ];
  protected readonly pageTitles: Record<AppView, string> = {
    library: 'Library',
    components: 'Component map',
  };
  protected readonly pageSubtitles: Record<AppView, string> = {
    library: 'Browse folders, manage document stages, and download files.',
    components: 'Syncfusion components used to build this document workspace.',
  };
  protected readonly downloadAssets: Readonly<Record<string, string>> =
    Object.freeze(
      Object.fromEntries(
        this.documents.map((document) => [
          document.id,
          DEMO_ASSET_BY_EXTENSION[document.extension],
        ]),
      ),
    );
  protected readonly toastPosition = { X: 'Right', Y: 'Top' };
  protected readonly allowedUploadExtensions = '.pdf,.doc,.docx,.xls,.xlsx,.png,.txt';

  protected activeView: AppView = 'library';
  protected activeStage: StageFilter = 'All';
  protected searchText = '';
  protected selectedFolderId = 'company';
  protected selectedDocument: DocumentRecord | null = null;
  protected visibleDocuments: DocumentRecord[] = [];
  protected folderRows: FolderTreeRow[] = [];
  protected folderSelectedRowIndex = 0;
  protected uploadPanelOpen = false;
  protected readonly downloadingIds = signal<ReadonlySet<string>>(new Set());
  protected readonly documentEditorServiceUrl =
    'https://document.syncfusion.com/web-services/docx-editor/api/documenteditor/';
  protected readonly documentEditorSettings = { useClientSideImport: true };
  protected readonly spreadsheetOpenUrl =
    'https://document.syncfusion.com/web-services/spreadsheet-editor/api/spreadsheet/open';
  protected readonly spreadsheetSaveUrl =
    'https://document.syncfusion.com/web-services/spreadsheet-editor/api/spreadsheet/save';
  protected readonly pdfResourceUrl =
    'https://cdn.syncfusion.com/ej2/36.1.28/dist/ej2-pdfviewer-lib';
  protected readonly editorOpen = signal(false);
  protected readonly editorKind = signal<'word' | 'pdf' | 'sheet' | 'image'>('word');
  protected readonly editorLoading = signal(false);
  protected readonly editorTitle = signal('');
  protected readonly pdfDocumentPath = signal('');
  private pendingSheetFile: File | null = null;
  private pendingImageDataUrl: string | null = null;

  private draftDocuments: DocumentRecord[] = [];
  private readonly localFiles = new Map<string, File>();
  protected expandedFolderIds = ['company', 'finance', 'projects'];
  private nextUploadId = 1;

  @ViewChild('toast')
  private toast?: ToastComponent;
  @ViewChild('uploader')
  private uploader?: UploaderComponent;
  @ViewChild('documentGrid')
  private documentGrid?: GridComponent;
  @ViewChild('documentEditorContainer')
  private documentEditorContainer?: DocumentEditorContainerComponent;
  @ViewChild('pdfViewer')
  private pdfViewer?: PdfViewerComponent;
  @ViewChild('spreadsheet')
  private spreadsheet?: SpreadsheetComponent;
  @ViewChild('imageEditor')
  private imageEditor?: ImageEditorComponent;

  constructor() {
    this.refreshLibrary();
  }

  protected get allDocuments(): DocumentRecord[] {
    return [...this.documents, ...this.draftDocuments];
  }

  protected get activeFolder(): Folder | null {
    return this.folders.find((folder) => folder.id === this.selectedFolderId) ?? null;
  }

  protected get breadcrumbItems(): Array<{ text: string }> {
    if (this.activeView === 'components') {
      return [{ text: 'Workspace' }, { text: 'Component map' }];
    }

    const names: string[] = [];
    let current = this.activeFolder;
    while (current) {
      names.unshift(current.name);
      current = current.parentId
        ? this.folders.find((folder) => folder.id === current?.parentId) ?? null
        : null;
    }
    return [{ text: 'Library' }, ...names.map((text) => ({ text }))];
  }

  protected get pageTitle(): string {
    return this.pageTitles[this.activeView];
  }

  protected get pageSubtitle(): string {
    return this.pageSubtitles[this.activeView];
  }

  protected get visibleFolderLabel(): string {
    return this.activeFolder?.name ?? 'All folders';
  }

  protected setView(view: AppView): void {
    this.activeView = view;
    this.uploadPanelOpen = false;
    if (view === 'library') this.refreshLibrary();
  }

  protected updateSearch(value: string): void {
    this.searchText = value;
    this.refreshVisibleDocuments();
  }

  protected selectStage(args: { text?: string }): void {
    const selected = this.stageOptions.find((stage) => stage === args.text);
    if (!selected) return;
    this.activeStage = selected;
    this.refreshVisibleDocuments();
  }

  protected get selectedStageIndex(): number {
    return this.stageOptions.indexOf(this.activeStage);
  }

  protected selectFolderRow(args: { data?: unknown; rowIndex?: number }): void {
    const id = readRecordId(args.data);
    if (!id || !this.folders.some((folder) => folder.id === id)) return;
    this.selectedFolderId = id;
    if (typeof args.rowIndex === 'number') {
      this.folderSelectedRowIndex = args.rowIndex;
    }
    this.refreshVisibleDocuments();
  }

  protected trackExpandedFolder(args: { rowData?: unknown }): void {
    const id = readRecordId(args.rowData);
    if (id && !this.expandedFolderIds.includes(id)) {
      this.expandedFolderIds = [...this.expandedFolderIds, id];
    }
  }

  protected trackCollapsedFolder(args: { rowData?: unknown }): void {
    const id = readRecordId(args.rowData);
    if (id) {
      this.expandedFolderIds = this.expandedFolderIds.filter(
        (expandedId) => expandedId !== id,
      );
    }
  }

  protected get folderTreeFullyExpanded(): boolean {
    const expandableFolderIds = this.folders
      .filter((folder) =>
        this.folders.some((child) => child.parentId === folder.id),
      )
      .map((folder) => folder.id);

    return expandableFolderIds.length > 0 &&
      expandableFolderIds.every((folderId) =>
        this.expandedFolderIds.includes(folderId),
      );
  }

  protected toggleFolderTreeExpansion(): void {
    this.expandedFolderIds = this.folderTreeFullyExpanded
      ? []
      : this.folders
        .filter((folder) =>
          this.folders.some((child) => child.parentId === folder.id),
        )
        .map((folder) => folder.id);
    this.folderRows = this.createFolderRows();
  }

  protected selectDocumentRow(args: { data?: unknown }): void {
    const id = readRecordId(args.data);
    this.selectedDocument =
      this.allDocuments.find((document) => document.id === id) ?? null;
  }

  protected documentGridDataBound(): void {
    const grid = this.documentGrid;
    const table = grid?.getContent().querySelector('.e-table');
    const height = grid ? Number.parseFloat(String(grid.height)) : Number.NaN;

    if (table && Number.isFinite(height) && table.scrollHeight < height) {
      grid?.hideScroll();
    }
  }

  protected selectDocument(document: DocumentRecord, event?: Event): void {
    event?.stopPropagation();
    this.selectedDocument = document;
  }

  protected async viewDocument(document: DocumentRecord, event?: Event): Promise<void> {
    event?.stopPropagation();
    this.editorTitle.set(document.name);
    this.editorOpen.set(true);
    this.editorLoading.set(true);
    const kind = this.editorKindFor(document.extension);
    this.editorKind.set(kind ?? 'word');

    try {
      const blob = await this.loadDocumentBlob(document);
      if (!this.editorOpen()) return;

      switch (kind) {
        case 'word': {
          const editor = this.documentEditorContainer?.documentEditor;
          if (!editor) throw new Error('The Syncfusion Document Editor is not ready.');
          await editor.openAsync(new File([blob], document.name, { type: blob.type }));
          break;
        }
        case 'pdf': {
          const dataUrl = await this.blobToDataUrl(blob);
          this.pdfDocumentPath.set(dataUrl);
          if (this.pdfViewer) {
            this.pdfViewer.downloadFileName = document.name;
          }
          break;
        }
        case 'sheet': {
          const file = new File([blob], document.name, { type: blob.type });
          this.pendingSheetFile = file;
          if (this.spreadsheet) {
            this.spreadsheet.open({ file });
            this.pendingSheetFile = null;
          }
          break;
        }
        case 'image': {
          const dataUrl = await this.blobToDataUrl(blob);
          this.pendingImageDataUrl = dataUrl;
          if (this.imageEditor) {
            this.imageEditor.open(dataUrl);
            this.pendingImageDataUrl = null;
          }
          break;
        }
        default:
          throw new Error(`Preview is not supported for .${document.extension} files.`);
      }
    } catch (error) {
      console.error(`Unable to open ${document.name}.`, error);
      this.showNotice(
        `Could not open ${document.name} in the Syncfusion viewer.`,
        'error',
      );
      this.editorOpen.set(false);
    } finally {
      this.editorLoading.set(false);
    }
  }

  protected editorContainerCreated(): void {
    // Document Editor opens in editable mode by default.
  }

  protected pdfViewerCreated(): void {
    const path = this.pdfDocumentPath();
    if (this.pdfViewer) {
      this.pdfViewer.downloadFileName = this.editorTitle();
      if (path) {
        this.pdfViewer.load(path, '');
      }
    }
  }

  protected spreadsheetCreated(): void {
    if (this.pendingSheetFile && this.spreadsheet) {
      this.spreadsheet.open({ file: this.pendingSheetFile });
      this.pendingSheetFile = null;
    }
  }

  protected imageEditorCreated(): void {
    if (this.pendingImageDataUrl && this.imageEditor) {
      this.imageEditor.open(this.pendingImageDataUrl);
      this.pendingImageDataUrl = null;
    }
  }

  protected closeEditor(): void {
    this.editorOpen.set(false);
    this.editorLoading.set(false);
    this.pdfDocumentPath.set('');
    this.pendingSheetFile = null;
    this.pendingImageDataUrl = null;
  }

  private editorKindFor(extension: DocumentExtension): 'word' | 'pdf' | 'sheet' | 'image' | null {
    switch (extension) {
      case 'docx':
      case 'txt':
        return 'word';
      case 'pdf':
        return 'pdf';
      case 'xlsx':
        return 'sheet';
      case 'png':
        return 'image';
      default:
        return null;
    }
  }

  private async loadDocumentBlob(document: DocumentRecord): Promise<Blob> {
    const localFile = this.localFiles.get(document.id);
    if (localFile) return localFile;

    const assetPath = this.downloadAssets[document.id];
    if (!assetPath) throw new Error(`No bundled asset is mapped for ${document.id}.`);
    const response = await fetch(assetPath);
    if (!response.ok) {
      throw new Error(`Sample file request failed with status ${response.status}.`);
    }
    const blob = await response.blob();
    if (blob.size === 0) throw new Error('The sample file is empty.');
    return blob;
  }

  private blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  protected async downloadDocument(
    document: DocumentRecord,
    event?: Event,
  ): Promise<void> {
    event?.stopPropagation();
    if (this.downloadingIds().has(document.id)) return;

    this.downloadingIds.update((ids) => new Set([...ids, document.id]));
    try {
      const localFile = this.localFiles.get(document.id);
      let blob: Blob;
      if (localFile) {
        blob = localFile;
      } else {
        const assetPath = this.downloadAssets[document.id];
        if (!assetPath) {
          throw new Error(`No bundled asset is mapped for ${document.id}.`);
        }
        const response = await fetch(assetPath);
        if (!response.ok) {
          throw new Error(`Sample file request failed with status ${response.status}.`);
        }
        blob = await response.blob();
        if (blob.size === 0) throw new Error('The sample file is empty.');
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = objectUrl;
      link.download = document.name.replace(/[\\/:*?"<>|]/g, '_');
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      this.showNotice(`${document.name} downloaded.`, 'success');
    } catch (error) {
      console.error(`Unable to download ${document.name}.`, error);
      this.showNotice(`Could not download ${document.name}.`, 'error');
    } finally {
      this.downloadingIds.update((ids) => {
        const updated = new Set(ids);
        updated.delete(document.id);
        return updated;
      });
    }
  }

  protected toggleUploadPanel(): void {
    this.uploadPanelOpen = !this.uploadPanelOpen;
  }

  protected onFilesSelected(args: UploaderSelectionEvent): void {
    const files = args.filesData ?? [];
    if (files.length === 0) return;

    let added = 0;
    let rejected = 0;
    for (const info of files) {
      const file = info.rawFile;
      const extension = file ? supportedExtension(file.name) : null;
      if (!file || file.size === 0 || !extension) {
        rejected += 1;
        continue;
      }

      const id = `upload-${this.nextUploadId++}`;
      const folderId = this.selectedFolderId === 'all'
        ? 'company'
        : this.selectedFolderId;
      this.localFiles.set(id, file);
      this.draftDocuments.unshift({
        id,
        name: file.name,
        extension,
        folderId,
        owner: 'Michael Carter',
        modifiedAt: new Date().toISOString(),
        sizeBytes: file.size,
        status: 'Available',
        isRecent: true,
        isFavorite: false,
      });
      added += 1;
    }

    this.uploader?.clearAll();
    this.refreshLibrary();
    if (added > 0 && rejected === 0) {
      this.showNotice(
        `${added} file${added === 1 ? '' : 's'} added as local drafts in ${this.visibleFolderLabel}.`,
        'success',
      );
    } else if (added > 0) {
      this.showNotice(
        `${added} file${added === 1 ? '' : 's'} added as drafts; ${rejected} unsupported or empty file${rejected === 1 ? '' : 's'} skipped.`,
        'error',
      );
    } else {
      this.showNotice(
        'Choose a non-empty PDF, Word, Excel, image, or text file.',
        'error',
      );
    }
  }

  protected stageFor(document: DocumentRecord): DocumentStage {
    if (this.localFiles.has(document.id)) return 'Draft';
    if (document.status === 'Archived') return 'Archived';
    if (document.isRecent) return 'In review';
    return 'Approved';
  }

  protected extensionClass(extension: DocumentExtension): string {
    return `file-type--${extension}`;
  }

  protected formatSize(sizeBytes: number): string {
    if (sizeBytes < 1024) return `${sizeBytes} B`;
    const sizeInKb = sizeBytes / 1024;
    if (sizeInKb < 1024) return `${sizeInKb.toFixed(0)} KB`;
    return `${(sizeInKb / 1024).toFixed(1)} MB`;
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(value));
  }

  protected folderLabel(folderId: string): string {
    return this.folders.find((folder) => folder.id === folderId)?.name
      ?? 'All documents';
  }

  protected initials(name: string): string {
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  private get allFoldersFilter(): string {
    return this.selectedFolderId === 'all' ? 'all' : this.selectedFolderId;
  }

  private refreshLibrary(): void {
    this.refreshVisibleDocuments();
    this.folderRows = this.createFolderRows();
  }

  private refreshVisibleDocuments(): void {
    this.visibleDocuments = filterDocuments(
      this.allDocuments,
      this.folders,
      this.allFoldersFilter,
      this.searchText,
    ).filter(
      (document) =>
        this.activeStage === 'All' ||
        this.stageFor(document) === this.activeStage,
    );

    if (
      !this.selectedDocument ||
      !this.visibleDocuments.some(
        (document) => document.id === this.selectedDocument?.id,
      )
    ) {
      this.selectedDocument = this.visibleDocuments[0] ?? null;
    }
  }

  private createFolderRows(): FolderTreeRow[] {
    return this.folders.map((folder) => {
      const descendantIds = this.descendantFolderIds(folder.id);
      const documentCount = this.allDocuments.filter((document) =>
        descendantIds.has(document.folderId),
      );
      return {
        ...folder,
        hasChildren: this.folders.some((child) => child.parentId === folder.id),
        fileCount: documentCount.length,
        sizeBytes: documentCount.reduce(
          (total, document) => total + document.sizeBytes,
          0,
        ),
        expanded: this.expandedFolderIds.includes(folder.id),
      };
    });
  }

  private descendantFolderIds(folderId: string): Set<string> {
    const result = new Set([folderId]);
    const pending = [folderId];
    while (pending.length > 0) {
      const parentId = pending.pop();
      if (!parentId) continue;
      for (const child of this.folders.filter(
        (folder) => folder.parentId === parentId,
      )) {
        if (!result.has(child.id)) {
          result.add(child.id);
          pending.push(child.id);
        }
      }
    }
    return result;
  }

  private showNotice(
    message: string,
    kind: 'success' | 'error',
  ): void {
    if (!this.toast) {
      throw new Error('The Syncfusion Toast component is unavailable.');
    }
    this.toast.content = message;
    this.toast.cssClass = kind === 'success' ? 'e-toast-success' : 'e-toast-danger';
    this.toast.show();
  }
}

function readRecordId(value: unknown): string | undefined {
  if (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'string'
  ) {
    return value.id;
  }
  return undefined;
}

function supportedExtension(name: string): DocumentExtension | null {
  const extension = name.split('.').pop()?.toLocaleLowerCase();
  if (
    extension === 'pdf' ||
    extension === 'docx' ||
    extension === 'xlsx' ||
    extension === 'png' ||
    extension === 'txt'
  ) {
    return extension;
  }
  if (extension === 'doc') return 'docx';
  if (extension === 'xls') return 'xlsx';
  return null;
}
