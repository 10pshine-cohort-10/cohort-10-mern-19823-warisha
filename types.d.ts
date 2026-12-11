export interface User {
  id: number;
  name: string;
  email: string;
}
export interface StoredUser extends User {
  password_hash: string;
}
export interface NoteInput {
  title: string;
  content: string;
}
export interface Note extends NoteInput {
  id: number;
  created_at: string | Date;
  updated_at: string | Date;
}
export interface SqlResult {
  affectedRows: number;
  insertId: number;
}
export interface SqlExecutor {
  execute(
    sql: string,
    args: (string | number | Date | boolean | null | Buffer)[],
  ): Promise<[unknown, unknown?]>;
}
export interface SqlConnection extends SqlExecutor {
  beginTransaction(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
  release(): void;
}
export interface SqlPool extends SqlExecutor {
  getConnection(): Promise<SqlConnection>;
}
export interface Repository {
  findUser(email: string): Promise<StoredUser | undefined>;
  createUser(data: {
    name: string;
    email: string;
    password_hash: string;
  }): Promise<User>;
  createSession(token: string, userId: number, expiresAt: Date): Promise<void>;
  sessionUser(token: string): Promise<User | null | undefined>;
  deleteSession(token: string): Promise<void>;
  listNotes(userId: number): Promise<Note[]>;
  saveNote(
    userId: number,
    id: number | null,
    data: NoteInput,
  ): Promise<Note | null>;
  listTrash(userId: number): Promise<Note[]>;
  restoreNote(userId: number, id: number): Promise<boolean>;
  importNotes(userId: number, notes: NoteInput[]): Promise<void>;
  deleteNote(userId: number, id: number): Promise<boolean>;
}
export interface IdentityResult {
  user: User;
}
export interface NoteListResult {
  notes: Note[];
}
export interface SavedNoteResult {
  note: Note;
}
export interface ImportResult {
  count: number;
}
export type ApiOptions = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
};
export type StatusError = Error & {
  status?: number;
  code?: string;
  type?: string;
};
export interface AuthFormProps {
  onLogin: (user: User) => void;
}
export interface NoteEditorProps {
  note: Note | null;
  onClose: () => void;
  onSaved: (note: Note) => void;
  onSessionExpired: () => void;
}
export interface DiscardDialogProps {
  onKeep: () => void;
  onDiscard: () => void;
}
export interface DeleteDialogProps {
  note: Note;
  busy: boolean;
  error: string;
  onCancel: () => void;
  onDelete: () => Promise<void>;
}

export type ApiResponse =
  | IdentityResult
  | NoteListResult
  | SavedNoteResult
  | ImportResult
  | null;
export type ApiMock = jest.MockedFunction<
  (path: string, options?: ApiOptions) => Promise<ApiResponse>
>;
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}
