/**
 * Icon Registry - Centralized Lucide icon mappings
 *
 * This module provides consistent icon mappings throughout the application,
 * replacing emoji usage with Lucide Vue icons for better clarity and accessibility.
 */

import {
  // Item type icons
  Video,
  Image,
  Music,
  Gamepad2,
  FileText,
  StickyNote,
  Pin,
  Calendar,
  File,

  // UI controls
  Search,
  X,
  Plus,
  Minus,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Info,

  // View modes
  Grid3x3,
  List,
  Network,
  BookOpen,

  // Status indicators
  Globe,
  Lock,
  Eye,
  EyeOff,

  // Actions
  Edit,
  Trash2,
  Save,
  Copy,
  ExternalLink,

  // Navigation
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  MoveUpRight,

  // Collections & platforms
  Folder,
  FolderOpen,
  Package,
  BookMarked,
  Film,
  Camera,
  Code,
  Palette,
  Library,
  Link,
  Star,
  Youtube,

  // Admin & tools
  Settings,
  Upload,
  Download,
  RefreshCw,

  // Resize & interactive
  Maximize2,
  Minimize2,
  Move,
  GripVertical,

  // Status & feedback
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  XCircle,

  // Special
  Sparkles,
  Volume2,
  PlayCircle
} from 'lucide-vue-next'

/**
 * Item type icon mappings
 * Maps item types to their corresponding Lucide icon components
 */
export const typeIcons = {
  video: Video,
  image: Image,
  sound: Music,
  interactive: Gamepad2,
  post: FileText,
  note: StickyNote,
  pin: Pin,
  log: Calendar,
  file: File,
  default: File
}

/**
 * Get icon component for item type
 * @param {string} type - Item type
 * @returns {Component} Lucide icon component
 */
export function getTypeIcon(type) {
  return typeIcons[type] || typeIcons.default
}

/**
 * Status icon mappings
 */
export const statusIcons = {
  public: Globe,
  private: Lock,
  visible: Eye,
  hidden: EyeOff,
  locked: Lock,
  unlocked: Globe
}

/**
 * View mode icon mappings
 */
export const viewModeIcons = {
  grid: Grid3x3,
  list: List,
  spatial: Network,
  folio: BookOpen,       // Renamed from workbook
  workbook: BookOpen     // Backward compatibility alias
}

/**
 * Action icon mappings
 */
export const actionIcons = {
  edit: Edit,
  delete: Trash2,
  remove: X,
  add: Plus,
  create: Plus,
  save: Save,
  copy: Copy,
  close: X,
  search: Search,
  info: Info,
  view: Eye,
  external: ExternalLink,
  link: Link
}

/**
 * Navigation icon mappings
 */
export const navigationIcons = {
  previous: ChevronLeft,
  next: ChevronRight,
  back: ArrowLeft,
  forward: ArrowRight,
  up: MoveUpRight,
  details: ExternalLink
}

/**
 * Zoom & control icon mappings
 */
export const controlIcons = {
  zoomIn: ZoomIn,
  zoomOut: ZoomOut,
  reset: RotateCcw,
  expand: Maximize2,
  collapse: Minimize2,
  move: Move,
  resize: GripVertical
}

/**
 * Collection type detection from name
 * Analyzes collection name to suggest appropriate icon
 * @param {string} name - Collection name
 * @returns {Component} Lucide icon component
 */
export function getCollectionIcon(name) {
  const lowercaseName = name.toLowerCase()

  // Music/Sound patterns
  if (lowercaseName.includes('music') ||
      lowercaseName.includes('sound') ||
      lowercaseName.includes('audio') ||
      lowercaseName.includes('spotify')) {
    return Music
  }

  // Video/Film patterns
  if (lowercaseName.includes('video') ||
      lowercaseName.includes('film') ||
      lowercaseName.includes('movie') ||
      lowercaseName.includes('youtube')) {
    return Film
  }

  // Photo/Image patterns
  if (lowercaseName.includes('photo') ||
      lowercaseName.includes('image') ||
      lowercaseName.includes('picture')) {
    return Camera
  }

  // Code/Dev patterns
  if (lowercaseName.includes('code') ||
      lowercaseName.includes('dev') ||
      lowercaseName.includes('programming')) {
    return Code
  }

  // Art/Design patterns
  if (lowercaseName.includes('art') ||
      lowercaseName.includes('design') ||
      lowercaseName.includes('creative')) {
    return Palette
  }

  // Books/Reading patterns
  if (lowercaseName.includes('book') ||
      lowercaseName.includes('read') ||
      lowercaseName.includes('library')) {
    return Library
  }

  // Notes/Writing patterns
  if (lowercaseName.includes('note') ||
      lowercaseName.includes('writing') ||
      lowercaseName.includes('log')) {
    return StickyNote
  }

  // Default fallback
  return Folder
}

/**
 * Platform/source icon mappings for Quick Pin Creator
 */
export const platformIcons = {
  book: BookMarked,      // 📚 Books (ISBN)
  movie: Film,           // 🎬 Movies (IMDb/TMDB)
  web: Link,             // 🔗 Web URLs
  github: Star,          // ⭐ GitHub (using Star as it's GitHub's symbol)
  youtube: Youtube,      // 📺 YouTube
  spotify: Music,        // Spotify
  link: Link,            // Generic links
  url: Link              // URLs
}

/**
 * Get platform icon by platform type or URL
 * @param {string} platform - Platform identifier
 * @returns {Component} Lucide icon component
 */
export function getPlatformIcon(platform) {
  return platformIcons[platform] || platformIcons.link
}

/**
 * Admin tool icon mappings
 */
export const adminIcons = {
  settings: Settings,
  upload: Upload,
  download: Download,
  refresh: RefreshCw,
  edit: Edit,
  delete: Trash2,
  view: Eye,
  create: Plus
}

/**
 * Feedback & status icons
 */
export const feedbackIcons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: AlertCircle
}

/**
 * All icons exported for direct usage
 */
export const icons = {
  // Item types
  Video,
  Image,
  Music,
  Gamepad2,
  FileText,
  StickyNote,
  Pin,
  Calendar,
  File,

  // UI controls
  Search,
  X,
  Plus,
  Minus,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Info,

  // View modes
  Grid3x3,
  List,
  Network,
  BookOpen,

  // Status
  Globe,
  Lock,
  Eye,
  EyeOff,

  // Actions
  Edit,
  Trash2,
  Save,
  Copy,
  ExternalLink,

  // Navigation
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  MoveUpRight,

  // Collections
  Folder,
  FolderOpen,
  Package,
  BookMarked,
  Film,
  Camera,
  Code,
  Palette,
  Library,
  Link,
  Star,
  Youtube,

  // Admin
  Settings,
  Upload,
  Download,
  RefreshCw,

  // Interactive
  Maximize2,
  Minimize2,
  Move,
  GripVertical,

  // Feedback
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  XCircle,

  // Special
  Sparkles,
  Volume2,
  PlayCircle
}

/**
 * Emoji to Lucide icon migration map
 * Use this to find replacements for existing emojis
 */
export const emojiToIconMap = {
  // Item types
  '🎬': Video,
  '🖼️': Image,
  '🎵': Music,
  '🎮': Gamepad2,
  '📝': FileText,
  '📄': StickyNote,
  '📌': Pin,
  '📆': Calendar,
  '📅': Calendar,
  '📦': Package,
  '📁': Folder,

  // UI controls
  '🔍': Search,
  '✕': X,
  '×': X,
  '➕': Plus,
  '−': Minus,
  '⊕': Plus,
  '⊙': RotateCcw,
  'ℹ️': Info,

  // View modes
  '▦': Grid3x3,
  '☰': List,
  '◈': Network,
  '▤': BookOpen,

  // Status
  '🌐': Globe,
  '🔒': Lock,
  '👁️': Eye,

  // Actions
  '✏️': Edit,
  '🗑️': Trash2,
  '🔗': Link,
  '⤢': ExternalLink,

  // Navigation
  '←': ArrowLeft,
  '→': ArrowRight,
  '⇲': Move,

  // Collections & platforms
  '📚': BookMarked,
  '📷': Camera,
  '💻': Code,
  '🎨': Palette,
  '⭐': Star,
  '📺': Youtube,

  // Sound
  '🔊': Volume2,
  '▶': PlayCircle,

  // Special
  '⚡': Sparkles,
  '✅': CheckCircle,
  '⚠️': AlertTriangle
}
