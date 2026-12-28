import { DEMO_DOCUMENTS, DOCUMENT_FOLDERS } from './document-data';
import {
  createDocumentHierarchy,
  filterDocuments,
} from './document-utils';

describe('document utilities', () => {
  it('filters a selected folder and its descendants', () => {
    const results = filterDocuments(
      DEMO_DOCUMENTS,
      DOCUMENT_FOLDERS,
      'finance',
      '',
    );

    expect(results.map((document) => document.id)).toContain('doc-001');
    expect(results.map((document) => document.id)).toContain('doc-002');
    expect(results.map((document) => document.id)).not.toContain('doc-003');
  });

  it('searches document filenames case-insensitively', () => {
    const results = filterDocuments(
      DEMO_DOCUMENTS,
      DOCUMENT_FOLDERS,
      'all',
      '  NORTHSTAR ',
    );

    expect(results.map((document) => document.id)).toEqual(['doc-023']);
  });

  it('creates folder parents and document leaves for the hierarchy view', () => {
    const tree = createDocumentHierarchy(
      DEMO_DOCUMENTS,
      DOCUMENT_FOLDERS,
    );
    const company = tree.find((node) => node.id === 'company');
    const finance = company?.children.find((node) => node.id === 'finance');
    const budgets = finance?.children.find((node) => node.id === 'budgets');

    expect(finance?.nodeType).toBe('folder');
    expect(budgets?.children.some((node) => node.id === 'doc-001')).toBe(true);
    expect(budgets?.children.find((node) => node.id === 'doc-001')?.nodeType)
      .toBe('document');
  });
});
