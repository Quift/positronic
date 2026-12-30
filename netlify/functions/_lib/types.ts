export type CommentStatus = "published" | "pending_email" | "pending_moderation" | "hidden";

export type CommentRecord = {
  id: string;
  key: string;
  slug: string;
  parentId?: string;
  authorName: string;
  authorRole?: string;
  emailHash: string;
  body: string;
  status: CommentStatus;
  createdAt: string;
  verifiedAt?: string;
};

export type PublicComment = {
  id: string;
  slug: string;
  parentId?: string;
  authorName: string;
  authorRole?: string;
  body: string;
  createdAt: string;
};

export type SubscriberStatus = "pending" | "confirmed" | "unsubscribed" | "pending_no_mailer";

export type SubscriberRecord = {
  email: string;
  emailHash: string;
  name?: string;
  status: SubscriberStatus;
  createdAt: string;
  confirmedAt?: string;
  unsubscribedAt?: string;
  unsubscribeTokenHash?: string;
};

export type TokenRecord =
  | {
      type: "comment";
      slug: string;
      commentKey: string;
      authorName: string;
      authorRole?: string;
      emailHash: string;
      expiresAt: string;
    }
  | {
      type: "subscribe";
      emailHash: string;
      authorName?: string;
      expiresAt: string;
    };

export type ReaderSession = {
  name: string;
  role?: string;
  emailHash: string;
  exp: number;
};

export interface CommunityStore {
  getJson<T>(key: string): Promise<T | null>;
  setJson<T>(key: string, value: T): Promise<void>;
  deleteKey(key: string): Promise<void>;
  listKeys(prefix: string): Promise<string[]>;
}

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export type CommunityDeps = {
  store: CommunityStore;
  mailer: Mailer | null;
  secret: string;
  adminToken: string;
  siteUrl: string;
  now?: () => Date;
};
