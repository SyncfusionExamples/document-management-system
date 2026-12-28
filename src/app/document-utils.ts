import {
  DocumentRecord,
  DocumentTreeNode,
  Folder,
} from './document-data';

export function filterDocuments(
  documents: DocumentRecord[],
  folders: Folder[],
  filter: string,
  searchText: string,
): DocumentRecord[] {
  const query = searchText.trim().toLocaleLowerCase();

  return documents.filter((document) => {
    const matchesSearch =
      !query || document.name.toLocaleLowerCase().includes(query);
    const matchesFilter =
      filter === 'all' ||
      (filter === 'recent' && document.isRecent) ||
      (filter === 'favorites' && document.isFavorite) ||
      isInFolderBranch(document.folderId, filter, folders);

    return matchesSearch && matchesFilter;
  });
}

export function createDocumentHierarchy(
  documents: DocumentRecord[],
  folders: Folder[],
): DocumentTreeNode[] {
  const buildFolder = (folder: Folder): DocumentTreeNode | null => {
    const childFolders = folders
      .filter((child) => child.parentId === folder.id)
      .map(buildFolder)
      .filter((child): child is DocumentTreeNode => child !== null);
    const childDocuments = documents
      .filter((document) => document.folderId === folder.id)
      .map((document) => ({
        ...document,
        nodeType: 'document' as const,
        children: [],
      }));

    if (
      folder.parentId !== null &&
      childFolders.length === 0 &&
      childDocuments.length === 0
    ) {
      return null;
    }

    return {
      id: folder.id,
      name: folder.name,
      nodeType: 'folder',
      children: [...childFolders, ...childDocuments],
    };
  };

  return folders
    .filter((folder) => folder.parentId === null)
    .map(buildFolder)
    .filter((folder): folder is DocumentTreeNode => folder !== null);
}

function isInFolderBranch(
  folderId: string,
  selectedFolderId: string,
  folders: Folder[],
): boolean {
  let current: string | null = folderId;

  while (current) {
    if (current === selectedFolderId) return true;
    current =
      folders.find((folder) => folder.id === current)?.parentId ?? null;
  }

  return false;
}
