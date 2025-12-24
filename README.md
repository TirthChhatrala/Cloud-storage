# File Haven

A modern, feature-rich file management application built with React, TypeScript, and Vite. File Haven provides an intuitive interface for managing files and folders with drag-and-drop functionality, real-time search, PDF preview, and role-based permissions.

![File Haven](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ Features

### 📁 File Management
- **Create & Organize**: Create folders, upload files, and organize your content
- **Drag & Drop**: Intuitive drag-and-drop interface for moving files and folders
- **Rename & Delete**: Easily rename items or move them to trash
- **Search & Filter**: Real-time search with advanced filtering by file type and size
- **Sort Options**: Sort by name, size, or modification date (ascending/descending)

### 🎨 User Interface
- **Dual View Modes**: Switch between grid and list views
- **Responsive Design**: Fully responsive layout that works on all devices
- **Dark Mode Support**: Built-in theme support with shadcn-ui components
- **Context Menu**: Right-click context menu for quick actions
- **Keyboard Shortcuts**: Efficient keyboard navigation (Ctrl+C, Ctrl+V, Delete, etc.)

### 📄 Document Management
- **PDF Preview**: Built-in PDF viewer with embedded document rendering
- **File Download**: Download files directly from the preview modal
- **Star Files**: Mark important files with a yellow star indicator
- **File Categories**: Automatic categorization (images, documents, videos, audio, code, etc.)

### 🔒 Role-Based Access Control
- **Owner**: Full access - create, edit, delete, move, and manage all files
- **Editor**: Upload, rename, and move files (no delete permissions)
- **Viewer**: Read-only access - view and download files only

### 🗑️ Trash Management
- **Soft Delete**: Files moved to trash can be restored
- **Restore**: Recover deleted items from trash
- **Permanent Delete**: Empty trash to permanently remove items

### 📦 Additional Features
- **Breadcrumb Navigation**: Easy navigation through folder hierarchy
- **Clipboard Operations**: Copy, cut, and paste files across folders
- **Upload Progress**: Visual feedback during file uploads
- **Folder Tree**: Sidebar navigation with expandable folder structure
- **Recent & Starred Views**: Quick access to recently modified and starred files

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
```sh
git clone https://github.com/TirthChhatrala/file-haven.git
cd file-haven
```

2. **Install dependencies**
```sh
npm install
```

3. **Start the development server**
```sh
npm run dev
```

4. **Open your browser**
Navigate to `http://localhost:5173` (or the port shown in your terminal)

## 📦 Build for Production

```sh
npm run build
```

The build output will be in the `dist` directory.

## 🛠️ Technology Stack

- **Frontend Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **UI Components**: shadcn-ui (Radix UI)
- **Styling**: Tailwind CSS
- **Drag & Drop**: @dnd-kit
- **PDF Viewing**: @pdf-viewer/react
- **Icons**: Lucide React
- **Routing**: React Router DOM
- **State Management**: React Context API + Hooks

## 📂 Project Structure

```
file-haven/
├── src/
│   ├── components/
│   │   ├── file-manager/      # File manager components
│   │   │   ├── Breadcrumbs.tsx
│   │   │   ├── ContextMenu.tsx
│   │   │   ├── DragOverlay.tsx
│   │   │   ├── FileGrid.tsx
│   │   │   ├── FileIcon.tsx
│   │   │   ├── FileItem.tsx
│   │   │   ├── FileManager.tsx
│   │   │   ├── FilePreview.tsx
│   │   │   ├── FolderTree.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── NewFolderItem.tsx
│   │   │   ├── PDFViewerModal.tsx
│   │   │   ├── RoleSelector.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Toolbar.tsx
│   │   │   └── UploadProgress.tsx
│   │   └── ui/                 # Reusable UI components
│   ├── contexts/
│   │   └── FileManagerContext.tsx
│   ├── hooks/
│   │   ├── useFileManager.ts
│   │   ├── useKeyboardShortcuts.ts
│   │   └── useUploadManager.ts
│   ├── types/
│   │   └── fileSystem.ts
│   ├── lib/
│   │   └── utils.ts
│   └── pages/
│       ├── Index.tsx
│       └── NotFound.tsx
├── public/
├── package.json
└── README.md
```

## 🎯 Key Features Implementation

### Role-Based Permissions

The application supports three user roles:

- **Owner**: Complete control over all files and folders
- **Editor**: Can upload, rename, and move files (cannot delete)
- **Viewer**: Read-only access with download capability

### Drag & Drop

Powered by `@dnd-kit`, the application supports:
- Dragging files and folders
- Dropping items into folders
- Visual feedback during drag operations
- Prevention of invalid drops (e.g., folder into itself)

### Search & Filters

- Real-time search across all file names
- Filter by file category (images, documents, videos, etc.)
- Sort by name, size, or modification date
- Combination of search and filters for precise results

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+C` | Copy selected items |
| `Ctrl+X` | Cut selected items |
| `Ctrl+V` | Paste items |
| `Delete` | Move to trash |
| `F2` | Rename selected item |
| `Ctrl+A` | Select all |
| `Esc` | Clear selection |

## 🎨 Customization

### Themes

The application uses shadcn-ui with Tailwind CSS for styling. You can customize the theme by editing:

- `tailwind.config.ts` - Tailwind configuration
- `src/index.css` - Global styles and CSS variables

### File Categories

To add or modify file categories, edit `src/types/fileSystem.ts`:

```typescript
export const FILE_EXTENSIONS: Record<FileCategory, string[]> = {
  image: ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'],
  document: ['pdf', 'doc', 'docx', 'txt', 'rtf'],
  video: ['mp4', 'avi', 'mkv', 'mov'],
  // Add more categories...
};
```

## 📝 License

This project is licensed under the MIT License.

##  Acknowledgments

- [shadcn-ui](https://ui.shadcn.com/) for the beautiful UI components
- [Lucide](https://lucide.dev/) for the icon set
- [@dnd-kit](https://dndkit.com/) for drag and drop functionality
- [Tailwind CSS](https://tailwindcss.com/) for utility-first CSS

## 📧 Contact

Tirth Chhatrala - [@TirthChhatrala](https://github.com/TirthChhatrala)

Project Link: [https://github.com/TirthChhatrala/file-haven](https://github.com/TirthChhatrala/file-haven)

---

Built with ❤️ using React, TypeScript, and Vite
