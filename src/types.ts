export interface GoogleDocSummary {
  id: string;
  title: string;
  mimeType: string;
  modifiedTime?: string;
  createdTime?: string;
  webViewLink?: string;
  iconLink?: string;
  thumbnailLink?: string;
  owners?: Array<{
    displayName: string;
    emailAddress: string;
    photoLink?: string;
  }>;
  starred?: boolean;
  size?: string;
  snippet?: string;
}

export interface DocumentContent {
  id: string;
  title: string;
  bodyText: string;
  revisionId?: string;
  lastModified?: string;
  isLocalOnly?: boolean;
  wordCount?: number;
  charCount?: number;
  paragraphs?: string[];
}

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export interface TemplateItem {
  id: string;
  title: string;
  category: 'business' | 'academic' | 'creative' | 'legal' | 'tech';
  description: string;
  icon: string;
  badge?: string;
  initialContent: string;
}

export interface AiAssistOption {
  id: string;
  label: string;
  icon: string;
  description: string;
  promptPrefix: string;
  type: 'rewrite' | 'expand' | 'summarize' | 'grammar' | 'translate' | 'tone' | 'custom';
}

export interface DocumentHistoryItem {
  timestamp: number;
  title: string;
  content: string;
  description: string;
}
