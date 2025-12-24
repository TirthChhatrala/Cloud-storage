import { useState, useCallback, useMemo, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { 
  FileNode, 
  FileManagerState, 
  FileCategory, 
  UserRole,
  ViewSection,
  getCategoryFromExtension 
} from '@/types/fileSystem';

// LocalStorage key
const STORAGE_KEY = 'file-haven-state';

// Serialize state to JSON (convert Dates to strings and remove Sets)
const serializeState = (state: FileManagerState): string => {
  const serializable = {
    ...state,
    selectedIds: Array.from(state.selectedIds),
    expandedFolderIds: Array.from(state.expandedFolderIds),
    files: JSON.parse(JSON.stringify(state.files, (key, value) => {
      if (value instanceof Date) {
        return value.toISOString();
      }
      return value;
    })),
    trash: JSON.parse(JSON.stringify(state.trash, (key, value) => {
      if (value instanceof Date) {
        return value.toISOString();
      }
      return value;
    })),
  };
  return JSON.stringify(serializable);
};

// Deserialize state from JSON (convert strings back to Dates and Sets)
const deserializeState = (json: string): FileManagerState => {
  const parsed = JSON.parse(json);
  
  const reviveNode = (node: any): FileNode => {
    return {
      ...node,
      createdAt: new Date(node.createdAt),
      updatedAt: new Date(node.updatedAt),
      deletedAt: node.deletedAt ? new Date(node.deletedAt) : undefined,
      children: node.children ? node.children.map(reviveNode) : undefined,
    };
  };

  return {
    ...parsed,
    selectedIds: new Set(parsed.selectedIds),
    expandedFolderIds: new Set(parsed.expandedFolderIds),
    files: parsed.files.map(reviveNode),
    trash: parsed.trash.map(reviveNode),
    clipboard: parsed.clipboard ? {
      ...parsed.clipboard,
    } : null,
    previewFile: parsed.previewFile ? reviveNode(parsed.previewFile) : null,
  };
};

// Load initial state from localStorage or use default
const loadInitialState = (): FileManagerState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return deserializeState(stored);
    }
  } catch (error) {
    console.error('Failed to load state from localStorage:', error);
  }
  
  // Fallback to default sample data
  return {
    files: generateSampleFiles(),
    trash: [],
    selectedIds: new Set(),
    expandedFolderIds: new Set(),
    currentFolderId: null,
    currentSection: 'my-drive',
    viewMode: 'grid',
    sortBy: 'name',
    sortOrder: 'asc',
    searchQuery: '',
    filterByType: null,
    filterBySize: null,
    userRole: 'owner',
    clipboard: null,
    previewFile: null,
  };
};

const generateSampleFiles = (): FileNode[] => {
  const now = new Date();
  const files: FileNode[] = [
    {
      id: 'folder-1',
      name: 'Documents',
      type: 'folder',
      size: 0,
      createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      parentId: null,
      children: [
        {
          id: 'file-1',
          name: 'Project Proposal.pdf',
          type: 'file',
          size: 2457600,
          createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
          parentId: 'folder-1',
          category: 'document',
          extension: 'pdf',
        },
        {
          id: 'file-2',
          name: 'Meeting Notes.docx',
          type: 'file',
          size: 45056,
          createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
          parentId: 'folder-1',
          category: 'document',
          extension: 'docx',
        },
        {
          id: 'folder-1-1',
          name: 'Contracts',
          type: 'folder',
          size: 0,
          createdAt: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
          parentId: 'folder-1',
          children: [
            {
              id: 'file-3',
              name: 'NDA.pdf',
              type: 'file',
              size: 1048576,
              createdAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
              updatedAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
              parentId: 'folder-1-1',
              category: 'document',
              extension: 'pdf',
            },
          ],
        },
      ],
    },
    {
      id: 'folder-2',
      name: 'Images',
      type: 'folder',
      size: 0,
      createdAt: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      parentId: null,
      children: [
        {
          id: 'file-4',
          name: 'Profile Photo.jpg',
          type: 'file',
          size: 524288,
          createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
          parentId: 'folder-2',
          category: 'image',
          extension: 'jpg',
        },
        {
          id: 'file-5',
          name: 'Banner.png',
          type: 'file',
          size: 1572864,
          createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
          parentId: 'folder-2',
          category: 'image',
          extension: 'png',
        },
      ],
    },
    {
      id: 'folder-3',
      name: 'Projects',
      type: 'folder',
      size: 0,
      createdAt: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 0.5 * 24 * 60 * 60 * 1000),
      parentId: null,
      children: [],
    },
    {
      id: 'file-6',
      name: 'README.md',
      type: 'file',
      size: 4096,
      createdAt: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 0.1 * 24 * 60 * 60 * 1000),
      parentId: null,
      category: 'code',
      extension: 'md',
    },
    {
      id: 'file-7',
      name: 'Budget.xlsx',
      type: 'file',
      size: 102400,
      createdAt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      parentId: null,
      category: 'spreadsheet',
      extension: 'xlsx',
    },
  ];

  return files;
};

export function useFileManager() {
  const [state, setState] = useState<FileManagerState>(() => loadInitialState());

  // Save state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, serializeState(state));
    } catch (error) {
      console.error('Failed to save state to localStorage:', error);
    }
  }, [state]);

  // Find a node by ID using DFS
  const findNodeById = useCallback((nodes: FileNode[], id: string): FileNode | null => {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findNodeById(node.children, id);
        if (found) return found;
      }
    }
    return null;
  }, []);

  // Find parent of a node
  const findParentNode = useCallback((nodes: FileNode[], id: string, parent: FileNode | null = null): FileNode | null => {
    for (const node of nodes) {
      if (node.id === id) return parent;
      if (node.children) {
        const found = findParentNode(node.children, id, node);
        if (found !== undefined) return found;
      }
    }
    return null;
  }, []);

  // Get all nodes in a flat array
  const getAllNodes = useCallback((nodes: FileNode[]): FileNode[] => {
    const result: FileNode[] = [];
    const traverse = (items: FileNode[]) => {
      for (const item of items) {
        result.push(item);
        if (item.children) traverse(item.children);
      }
    };
    traverse(nodes);
    return result;
  }, []);

  // Get children of current folder
  const getCurrentFolderContents = useCallback((): FileNode[] => {
    if (state.currentFolderId === null) {
      return state.files;
    }
    const folder = findNodeById(state.files, state.currentFolderId);
    return folder?.children || [];
  }, [state.files, state.currentFolderId, findNodeById]);

  // Get recent files (opened/updated in last 7 days)
  const getRecentFiles = useCallback((): FileNode[] => {
    const allNodes = getAllNodes(state.files);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    return allNodes
      .filter(node => node.type === 'file' && node.updatedAt >= sevenDaysAgo)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }, [state.files, getAllNodes]);

  // Get starred files
  const getStarredFiles = useCallback((): FileNode[] => {
    const allNodes = getAllNodes(state.files);
    return allNodes.filter(node => node.isStarred);
  }, [state.files, getAllNodes]);

  // Apply filters and search
  const getFilteredContents = useCallback((): FileNode[] => {
    let contents: FileNode[];
    
    // Get base contents based on current section
    switch (state.currentSection) {
      case 'recent':
        contents = getRecentFiles();
        break;
      case 'starred':
        contents = getStarredFiles();
        break;
      case 'trash':
        contents = state.trash;
        break;
      case 'my-drive':
      default:
        contents = getCurrentFolderContents();
        break;
    }

    // Search filter
    if (state.searchQuery) {
      const query = state.searchQuery.toLowerCase();
      if (state.currentSection === 'my-drive') {
        const allNodes = getAllNodes(state.files);
        contents = allNodes.filter(node => 
          node.name.toLowerCase().includes(query)
        );
      } else {
        contents = contents.filter(node =>
          node.name.toLowerCase().includes(query)
        );
      }
    }

    // Type filter
    if (state.filterByType) {
      contents = contents.filter(node => 
        node.type === 'folder' || node.category === state.filterByType
      );
    }

    // Size filter
    if (state.filterBySize) {
      contents = contents.filter(node => 
        node.type === 'folder' || 
        (node.size >= state.filterBySize!.min && node.size <= state.filterBySize!.max)
      );
    }

    // Sort
    contents = [...contents].sort((a, b) => {
      // Folders first
      if (a.type !== b.type) {
        return a.type === 'folder' ? -1 : 1;
      }

      let comparison = 0;
      switch (state.sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
        case 'updatedAt':
          comparison = a.updatedAt.getTime() - b.updatedAt.getTime();
          break;
      }

      return state.sortOrder === 'asc' ? comparison : -comparison;
    });

    return contents;
  }, [state.currentSection, state.searchQuery, state.filterByType, state.filterBySize, state.sortBy, state.sortOrder, state.trash, getCurrentFolderContents, getRecentFiles, getStarredFiles, getAllNodes, state.files]);

  // Get breadcrumb path
  const getBreadcrumbs = useCallback(() => {
    const breadcrumbs: { id: string | null; name: string }[] = [
      { id: null, name: 'My Drive' }
    ];

    if (state.currentFolderId) {
      const path: FileNode[] = [];
      let currentId: string | null = state.currentFolderId;

      while (currentId) {
        const node = findNodeById(state.files, currentId);
        if (node) {
          path.unshift(node);
          currentId = node.parentId;
        } else {
          break;
        }
      }

      path.forEach(node => {
        breadcrumbs.push({ id: node.id, name: node.name });
      });
    }

    return breadcrumbs;
  }, [state.currentFolderId, state.files, findNodeById]);

  // Check if a folder is ancestor of another
  const isAncestor = useCallback((potentialAncestorId: string, nodeId: string): boolean => {
    let currentId: string | null = nodeId;
    while (currentId) {
      if (currentId === potentialAncestorId) return true;
      const node = findNodeById(state.files, currentId);
      currentId = node?.parentId || null;
    }
    return false;
  }, [state.files, findNodeById]);

  // Selection handlers
  const selectItem = useCallback((id: string, ctrlKey: boolean, shiftKey: boolean) => {
    setState(prev => {
      const newSelected = new Set(prev.selectedIds);
      
      if (ctrlKey) {
        if (newSelected.has(id)) {
          newSelected.delete(id);
        } else {
          newSelected.add(id);
        }
      } else if (shiftKey && prev.selectedIds.size > 0) {
        const contents = getFilteredContents();
        const lastSelectedId = Array.from(prev.selectedIds).pop()!;
        const lastIndex = contents.findIndex(n => n.id === lastSelectedId);
        const currentIndex = contents.findIndex(n => n.id === id);
        
        if (lastIndex !== -1 && currentIndex !== -1) {
          const start = Math.min(lastIndex, currentIndex);
          const end = Math.max(lastIndex, currentIndex);
          for (let i = start; i <= end; i++) {
            newSelected.add(contents[i].id);
          }
        }
      } else {
        newSelected.clear();
        newSelected.add(id);
      }

      return { ...prev, selectedIds: newSelected };
    });
  }, [getFilteredContents]);

  const clearSelection = useCallback(() => {
    setState(prev => ({ ...prev, selectedIds: new Set() }));
  }, []);

  const selectAll = useCallback(() => {
    const contents = getFilteredContents();
    setState(prev => ({
      ...prev,
      selectedIds: new Set(contents.map(n => n.id)),
    }));
  }, [getFilteredContents]);

  // CRUD operations
  const createFolder = useCallback((name: string) => {
    if (state.userRole === 'viewer') return;

    const newFolder: FileNode = {
      id: uuidv4(),
      name,
      type: 'folder',
      size: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      parentId: state.currentFolderId,
      children: [],
    };

    setState(prev => {
      const newFiles = JSON.parse(JSON.stringify(prev.files));
      
      if (prev.currentFolderId === null) {
        newFiles.push(newFolder);
      } else {
        const parent = findNodeById(newFiles, prev.currentFolderId);
        if (parent && parent.children) {
          parent.children.push(newFolder);
          parent.updatedAt = new Date();
        }
      }

      return { ...prev, files: newFiles };
    });

    return newFolder.id;
  }, [state.currentFolderId, state.userRole, findNodeById]);

  const createFile = useCallback((name: string, size: number = 0, data?: string) => {
    if (state.userRole === 'viewer') return;

    const extension = name.includes('.') ? name.split('.').pop()!.toLowerCase() : '';
    const category = getCategoryFromExtension(extension);

    const newFile: FileNode = {
      id: uuidv4(),
      name,
      type: 'file',
      size,
      createdAt: new Date(),
      updatedAt: new Date(),
      parentId: state.currentFolderId,
      category,
      extension,
      data,
    };

    setState(prev => {
      const newFiles = JSON.parse(JSON.stringify(prev.files));
      
      if (prev.currentFolderId === null) {
        newFiles.push(newFile);
      } else {
        const parent = findNodeById(newFiles, prev.currentFolderId);
        if (parent && parent.children) {
          parent.children.push(newFile);
          parent.updatedAt = new Date();
        }
      }

      return { ...prev, files: newFiles };
    });

    return newFile.id;
  }, [state.currentFolderId, state.userRole, findNodeById]);

  const renameItem = useCallback((id: string, newName: string) => {
    if (state.userRole === 'viewer') return;

    setState(prev => {
      const newFiles = JSON.parse(JSON.stringify(prev.files));
      const node = findNodeById(newFiles, id);
      
      if (node) {
        node.name = newName;
        node.updatedAt = new Date();
        
        if (node.type === 'file') {
          const extension = newName.includes('.') ? newName.split('.').pop()!.toLowerCase() : '';
          node.extension = extension;
          node.category = getCategoryFromExtension(extension);
        }
      }

      return { ...prev, files: newFiles };
    });
  }, [state.userRole, findNodeById]);

  const deleteItems = useCallback((ids: string[]) => {
    if (state.userRole === 'viewer') return;

    // If in trash section, permanently delete
    if (state.currentSection === 'trash') {
      setState(prev => ({
        ...prev,
        trash: prev.trash.filter(node => !ids.includes(node.id)),
        selectedIds: new Set(),
      }));
      return;
    }

    // Otherwise, move to trash
    setState(prev => {
      const newFiles = JSON.parse(JSON.stringify(prev.files));
      const nodesToTrash: FileNode[] = [];
      
      const extractNodes = (nodes: FileNode[]): FileNode[] => {
        return nodes.filter(node => {
          if (ids.includes(node.id)) {
            nodesToTrash.push({ ...node, deletedAt: new Date() });
            return false;
          }
          if (node.children) {
            node.children = extractNodes(node.children);
          }
          return true;
        });
      };

      const newSelectedIds = new Set(prev.selectedIds);
      ids.forEach(id => newSelectedIds.delete(id));

      return { 
        ...prev, 
        files: extractNodes(newFiles),
        trash: [...prev.trash, ...nodesToTrash],
        selectedIds: newSelectedIds,
      };
    });
  }, [state.userRole, state.currentSection]);

  // Restore items from trash
  const restoreItems = useCallback((ids: string[]) => {
    if (state.userRole === 'viewer') return;

    setState(prev => {
      const itemsToRestore = prev.trash.filter(node => ids.includes(node.id));
      const remainingTrash = prev.trash.filter(node => !ids.includes(node.id));
      
      // Restore to root for simplicity
      const restoredItems = itemsToRestore.map(item => ({
        ...item,
        parentId: null,
        deletedAt: undefined,
      }));

      return {
        ...prev,
        files: [...prev.files, ...restoredItems],
        trash: remainingTrash,
        selectedIds: new Set(),
      };
    });
  }, [state.userRole]);

  // Empty trash
  const emptyTrash = useCallback(() => {
    if (state.userRole === 'viewer') return;
    setState(prev => ({ ...prev, trash: [], selectedIds: new Set() }));
  }, [state.userRole]);

  // Toggle star on items
  const toggleStar = useCallback((ids: string[]) => {
    setState(prev => {
      const newFiles = JSON.parse(JSON.stringify(prev.files));
      
      const toggleStarRecursive = (nodes: FileNode[]) => {
        for (const node of nodes) {
          if (ids.includes(node.id)) {
            node.isStarred = !node.isStarred;
          }
          if (node.children) {
            toggleStarRecursive(node.children);
          }
        }
      };
      
      toggleStarRecursive(newFiles);
      return { ...prev, files: newFiles };
    });
  }, []);

  // Open file for preview
  const openFile = useCallback((node: FileNode) => {
    if (node.type === 'file') {
      setState(prev => ({ ...prev, previewFile: node }));
    }
  }, []);

  // Close file preview
  const closePreview = useCallback(() => {
    setState(prev => ({ ...prev, previewFile: null }));
  }, []);

  // Download selected files (folders are ignored)
  const downloadItems = useCallback((ids: string[]) => {
    const nodes = ids
      .map(id => findNodeById(state.files, id))
      .filter((n): n is FileNode => !!n);

    const files = nodes.filter(n => n.type === 'file');

    files.forEach(file => {
      // Simulate file content based on metadata
      const content = `File: ${file.name}\nSize: ${file.size} bytes\nDownloaded: ${new Date().toISOString()}\n`;
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }, [state.files, findNodeById]);

  // Preview a file in a new tab. PDFs open in the browser's native viewer.
  const previewInNewTab = useCallback((id: string) => {
    const node = findNodeById(state.files, id);
    if (!node || node.type !== 'file') return;

    // If PDF, open a small valid sample PDF in the native viewer (demo content)
    if ((node.extension || '').toLowerCase() === 'pdf') {
      const SAMPLE_PDF_BASE64 =
        'JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PC9UeXBlL0NhdGFsb2cvUGFnZXMgMiAwIFI+PgplbmRvYmoKMiAwIG9iago8PC9UeXBlL1BhZ2VzL0tpZHMgWyAzIDAgUiBdL0NvdW50IDE+PgplbmRvYmoKMyAwIG9iago8PC9UeXBlL1BhZ2UvUGFyZW50IDIgMCBSL01lZGlhQm94IFswIDAgNjEyIDc5Ml0vQ29udGVudHMgNCAwIFIvUmVzb3VyY2VzIDw8L0ZvbnQgPDwvRjEgNSAwIFI+PiA+PiA+PgplbmRvYmoKNCAwIG9iago8PC9MZW5ndGggNTU+PnN0cmVhbQpCVCAvRjEgMjQgVGYgMTAwIDcwMCBUZCAoSGVsbG8gUERGKSBUaiBFCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iago8PC9UeXBlL0ZvbnQvU3VidHlwZS9UeXBlMS9CYXNlRm9udC9IZWx2ZXRpY2E+PgplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDEwIDAwMDAwIG4gCjAwMDAwMDAwNjIgMDAwMDAgbiAKMDAwMDAwMDE1MyAwMDAwMCBuIAowMDAwMDAwMjUyIDAwMDAwIG4gCjAwMDAwMDAzMzUgMDAwMDAgbiAKdHJhaWxlcgo8PC9Sb290IDEgMCBSL1NpemUgNj4+CnN0YXJ0eHJlZgozNzYKJSVFT0Y=';

      const binary = atob(SAMPLE_PDF_BASE64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      return;
    }

    // Fallback: open a simple HTML page with metadata
    const html = `<!doctype html><html><head><meta charset="utf-8" />
    <title>Preview - ${node.name}</title></head>
    <body style="font-family:system-ui;margin:24px">
    <h1 style="margin:0 0 12px">${node.name}</h1>
    <table style="border-collapse:collapse">
      <tr><td style="padding:6px 12px;color:#6b7280">Type</td><td>${(node.extension||'Unknown').toUpperCase()}</td></tr>
      <tr><td style="padding:6px 12px;color:#6b7280">Size</td><td>${node.size} bytes</td></tr>
      <tr><td style="padding:6px 12px;color:#6b7280">Created</td><td>${new Date(node.createdAt).toLocaleString()}</td></tr>
      <tr><td style="padding:6px 12px;color:#6b7280">Modified</td><td>${new Date(node.updatedAt).toLocaleString()}</td></tr>
    </table>
    <p style="color:#6b7280">No embedded preview available for this file type in the demo.</p>
    </body></html>`;
    const htmlBlob = new Blob([html], { type: 'text/html' });
    const htmlUrl = URL.createObjectURL(htmlBlob);
    window.open(htmlUrl, '_blank');
    setTimeout(() => URL.revokeObjectURL(htmlUrl), 60_000);
  }, [state.files, findNodeById]);

  // Set current section
  const setCurrentSection = useCallback((section: ViewSection) => {
    setState(prev => ({
      ...prev,
      currentSection: section,
      currentFolderId: section === 'my-drive' ? null : prev.currentFolderId,
      selectedIds: new Set(),
    }));
  }, []);

  const moveItems = useCallback((ids: string[], targetFolderId: string | null) => {
    if (state.userRole === 'viewer') return false;

    // Validate: can't move folder into itself or its children
    for (const id of ids) {
      if (targetFolderId && (id === targetFolderId || isAncestor(id, targetFolderId))) {
        return false;
      }
    }

    setState(prev => {
      const newFiles = JSON.parse(JSON.stringify(prev.files));
      const nodesToMove: FileNode[] = [];

      // Extract nodes
      const extractNodes = (nodes: FileNode[]): FileNode[] => {
        return nodes.filter(node => {
          if (ids.includes(node.id)) {
            nodesToMove.push(node);
            return false;
          }
          if (node.children) {
            node.children = extractNodes(node.children);
          }
          return true;
        });
      };

      const filesAfterExtract = extractNodes(newFiles);

      // Insert nodes into target
      nodesToMove.forEach(node => {
        node.parentId = targetFolderId;
        node.updatedAt = new Date();
      });

      if (targetFolderId === null) {
        filesAfterExtract.push(...nodesToMove);
      } else {
        const targetFolder = findNodeById(filesAfterExtract, targetFolderId);
        if (targetFolder && targetFolder.children) {
          targetFolder.children.push(...nodesToMove);
          targetFolder.updatedAt = new Date();
        }
      }

      return { ...prev, files: filesAfterExtract };
    });

    return true;
  }, [state.userRole, isAncestor, findNodeById]);

  // Clipboard operations
  const copyItems = useCallback((ids: string[]) => {
    setState(prev => ({ ...prev, clipboard: { ids, operation: 'copy' } }));
  }, []);

  const cutItems = useCallback((ids: string[]) => {
    if (state.userRole === 'viewer') return;
    setState(prev => ({ ...prev, clipboard: { ids, operation: 'cut' } }));
  }, [state.userRole]);

  const pasteItems = useCallback(() => {
    if (!state.clipboard || state.userRole === 'viewer') return;

    if (state.clipboard.operation === 'cut') {
      moveItems(state.clipboard.ids, state.currentFolderId);
      setState(prev => ({ ...prev, clipboard: null }));
    } else {
      // Deep copy
      setState(prev => {
        const newFiles = JSON.parse(JSON.stringify(prev.files));
        
        const copyNode = (node: FileNode, newParentId: string | null): FileNode => {
          const copy: FileNode = {
            ...JSON.parse(JSON.stringify(node)),
            id: uuidv4(),
            name: `${node.name} (Copy)`,
            parentId: newParentId,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          if (copy.children) {
            copy.children = copy.children.map(child => copyNode(child, copy.id));
          }
          
          return copy;
        };

        prev.clipboard!.ids.forEach(id => {
          const original = findNodeById(newFiles, id);
          if (original) {
            const copy = copyNode(original, prev.currentFolderId);
            
            if (prev.currentFolderId === null) {
              newFiles.push(copy);
            } else {
              const targetFolder = findNodeById(newFiles, prev.currentFolderId);
              if (targetFolder?.children) {
                targetFolder.children.push(copy);
              }
            }
          }
        });

        return { ...prev, files: newFiles };
      });
    }
  }, [state.clipboard, state.currentFolderId, state.userRole, moveItems, findNodeById]);

  // Navigation
  const navigateToFolder = useCallback((folderId: string | null) => {
    setState(prev => ({
      ...prev,
      currentFolderId: folderId,
      selectedIds: new Set(),
    }));
  }, []);

  const toggleFolderExpand = useCallback((folderId: string) => {
    setState(prev => {
      const newExpanded = new Set(prev.expandedFolderIds);
      if (newExpanded.has(folderId)) {
        newExpanded.delete(folderId);
      } else {
        newExpanded.add(folderId);
      }
      return { ...prev, expandedFolderIds: newExpanded };
    });
  }, []);

  // View & filter setters
  const setViewMode = useCallback((mode: 'grid' | 'list') => {
    setState(prev => ({ ...prev, viewMode: mode }));
  }, []);

  const setSortBy = useCallback((sortBy: 'name' | 'size' | 'updatedAt') => {
    setState(prev => ({ ...prev, sortBy }));
  }, []);

  const setSortOrder = useCallback((sortOrder: 'asc' | 'desc') => {
    setState(prev => ({ ...prev, sortOrder }));
  }, []);

  const toggleSortOrder = useCallback(() => {
    setState(prev => ({ 
      ...prev, 
      sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' 
    }));
  }, []);

  const setSearchQuery = useCallback((query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }));
  }, []);

  const setFilterByType = useCallback((type: FileCategory | null) => {
    setState(prev => ({ ...prev, filterByType: type }));
  }, []);

  const setFilterBySize = useCallback((filter: { min: number; max: number } | null) => {
    setState(prev => ({ ...prev, filterBySize: filter }));
  }, []);

  const setUserRole = useCallback((role: UserRole) => {
    setState(prev => ({ ...prev, userRole: role }));
  }, []);

  // Check if name exists in current folder
  const checkNameExists = useCallback((name: string, excludeId?: string): boolean => {
    const contents = getCurrentFolderContents();
    return contents.some(node => 
      node.name.toLowerCase() === name.toLowerCase() && node.id !== excludeId
    );
  }, [getCurrentFolderContents]);

  // Calculate storage used
  const getStorageUsed = useCallback(() => {
    const allNodes = getAllNodes(state.files);
    return allNodes.reduce((total, node) => total + (node.type === 'file' ? node.size : 0), 0);
  }, [state.files, getAllNodes]);

  return {
    state,
    // Queries
    findNodeById: (id: string) => findNodeById(state.files, id),
    getCurrentFolderContents,
    getFilteredContents,
    getBreadcrumbs,
    getAllNodes: () => getAllNodes(state.files),
    checkNameExists,
    isAncestor,
    getStorageUsed,
    // Selection
    selectItem,
    clearSelection,
    selectAll,
    // CRUD
    createFolder,
    createFile,
    renameItem,
    deleteItems,
    moveItems,
    // Trash
    restoreItems,
    emptyTrash,
    // Star
    toggleStar,
    // Preview
    openFile,
    closePreview,
    // Download
    downloadItems,
    // Preview
    previewInNewTab,
    // Clipboard
    copyItems,
    cutItems,
    pasteItems,
    // Navigation
    navigateToFolder,
    toggleFolderExpand,
    setCurrentSection,
    // View & filters
    setViewMode,
    setSortBy,
    setSortOrder,
    toggleSortOrder,
    setSearchQuery,
    setFilterByType,
    setFilterBySize,
    setUserRole,
  };
}