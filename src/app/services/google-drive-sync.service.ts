import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { BarStateService } from './bar-state.service';

export interface GoogleDriveConfig {
  clientId: string;
  autoSync: boolean;
  lastSyncedAt: string | null;
  lastSyncAction: 'push' | 'pull' | 'merge' | null;
}

export interface RemoteFileMeta {
  id: string;
  name: string;
  modifiedTime: string;
  size?: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface StoredToken {
  accessToken: string;
  expiresAt: number;
  clientId: string;
}

interface GisTokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
}

interface GisTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
}

interface GoogleIdentityGlobal {
  accounts?: {
    oauth2?: {
      initTokenClient: (config: {
        client_id: string;
        scope: string;
        callback: (resp: GisTokenResponse) => void;
        error_callback?: (err: { type?: string; message?: string }) => void;
      }) => GisTokenClient;
      revoke: (token: string, done?: () => void) => void;
    };
  };
}

const CONFIG_STORAGE_KEY = 'home_bar_gdrive_config_v1';
const TOKEN_SESSION_KEY = 'home_bar_gdrive_token_v1';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const BACKUP_FILE_NAME = 'home-bar-state.json';
const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
const AUTO_SYNC_DEBOUNCE_MS = 2500;

@Injectable({ providedIn: 'root' })
export class GoogleDriveSyncService {
  private readonly bar = inject(BarStateService);

  private readonly config = signal<GoogleDriveConfig>(this.loadConfig());
  private readonly tokenState = signal<StoredToken | null>(this.loadSessionToken());

  readonly clientId = computed(() => this.config().clientId);
  readonly autoSync = computed(() => this.config().autoSync);
  readonly lastSyncedAt = computed(() => this.config().lastSyncedAt);
  readonly lastSyncAction = computed(() => this.config().lastSyncAction);
  readonly isConfigured = computed(() => this.config().clientId.trim().length > 0);

  readonly isConnected = computed(() => {
    const tok = this.tokenState();
    if (!tok) return false;
    return (
      tok.clientId === this.config().clientId &&
      tok.expiresAt > Date.now() + 15_000
    );
  });

  readonly syncStatus = signal<SyncStatus>('idle');
  readonly statusMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly remoteFile = signal<RemoteFileMeta | null>(null);
  readonly checkingRemote = signal(false);

  private gisLoadPromise: Promise<void> | null = null;
  private autoSyncTimer: ReturnType<typeof setTimeout> | null = null;
  private lastHandledRevision = 0;

  constructor() {
    effect(() => {
      this.saveConfig(this.config());
    });

    // Debounced auto-push on local edits when connected and autoSync is enabled
    effect(() => {
      const rev = this.bar.localRevision();
      const auto = this.autoSync();
      const connected = this.isConnected();

      if (rev === this.lastHandledRevision) {
        return;
      }
      this.lastHandledRevision = rev;

      if (!auto || !connected) {
        return;
      }

      if (this.autoSyncTimer) {
        clearTimeout(this.autoSyncTimer);
      }
      this.autoSyncTimer = setTimeout(() => {
        this.autoSyncTimer = null;
        if (this.autoSync() && this.isConnected()) {
          void this.pushToDrive(true);
        }
      }, AUTO_SYNC_DEBOUNCE_MS);
    });
  }

  setClientId(rawClientId: string): void {
    const trimmed = rawClientId.trim();
    const changed = trimmed !== this.config().clientId;
    this.config.update((prev) => ({
      ...prev,
      clientId: trimmed,
    }));
    if (changed) {
      this.clearToken();
      this.remoteFile.set(null);
      this.errorMessage.set(null);
      this.statusMessage.set(
        trimmed ? 'Saved Google OAuth Client ID.' : 'Cleared Client ID.'
      );
    }
  }

  setAutoSync(enabled: boolean): void {
    this.config.update((prev) => ({
      ...prev,
      autoSync: enabled,
    }));
  }

  async connect(promptMode: '' | 'consent' | 'select_account' = ''): Promise<boolean> {
    const clientId = this.config().clientId.trim();
    if (!clientId) {
      this.errorMessage.set('Enter and save your Google OAuth Client ID first.');
      return false;
    }

    this.errorMessage.set(null);
    this.statusMessage.set('Connecting to Google Drive...');
    this.syncStatus.set('syncing');

    try {
      await this.ensureGisLoaded();
      const token = await this.requestAccessToken(clientId, promptMode);
      this.storeToken(token);
      await this.refreshRemoteMetadata();
      this.syncStatus.set('synced');
      this.statusMessage.set('Connected to Google Drive (appDataFolder).');
      return true;
    } catch (err) {
      this.syncStatus.set('error');
      this.statusMessage.set(null);
      this.errorMessage.set(
        err instanceof Error ? err.message : 'Google sign-in failed.'
      );
      return false;
    }
  }

  disconnect(): void {
    const tok = this.tokenState();
    if (tok) {
      const g = (window as unknown as { google?: GoogleIdentityGlobal }).google;
      try {
        g?.accounts?.oauth2?.revoke(tok.accessToken, () => {});
      } catch {
        // Ignore revoke errors if GIS isn't loaded
      }
    }
    this.clearToken();
    this.remoteFile.set(null);
    this.syncStatus.set('idle');
    this.errorMessage.set(null);
    this.statusMessage.set('Disconnected from Google Drive.');
  }

  async refreshRemoteMetadata(): Promise<RemoteFileMeta | null> {
    const token = this.getValidAccessToken();
    if (!token) {
      return null;
    }
    this.checkingRemote.set(true);
    try {
      const file = await this.findRemoteFile(token);
      this.remoteFile.set(file);
      return file;
    } catch (err) {
      this.handleDriveError(err);
      return null;
    } finally {
      this.checkingRemote.set(false);
    }
  }

  async pushToDrive(silent = false): Promise<boolean> {
    const token = await this.ensureValidToken(!silent);
    if (!token) return false;

    this.syncStatus.set('syncing');
    this.errorMessage.set(null);
    if (!silent) {
      this.statusMessage.set('Uploading bar data to Google Drive...');
    }

    try {
      const existing =
        this.remoteFile() ?? (await this.findRemoteFile(token));
      const payload = this.bar.exportBackupJson();
      const uploaded = await this.uploadRemoteJson(token, payload, existing?.id);

      this.remoteFile.set(uploaded);
      this.recordSync('push');
      this.syncStatus.set('synced');
      this.statusMessage.set(
        silent
          ? 'Auto-synced changes to Google Drive.'
          : 'Uploaded your bar and recipes to Google Drive.'
      );
      return true;
    } catch (err) {
      this.handleDriveError(err);
      return false;
    }
  }

  async pullFromDrive(): Promise<boolean> {
    const token = await this.ensureValidToken(true);
    if (!token) return false;

    this.syncStatus.set('syncing');
    this.errorMessage.set(null);
    this.statusMessage.set('Downloading backup from Google Drive...');

    try {
      const file = await this.findRemoteFile(token);
      this.remoteFile.set(file);
      if (!file) {
        this.syncStatus.set('idle');
        this.statusMessage.set(null);
        this.errorMessage.set(
          'No cloud backup found in Google Drive yet. Push from a device first.'
        );
        return false;
      }

      const jsonText = await this.downloadRemoteJson(token, file.id);
      const summary = this.bar.applyRemoteState(jsonText);
      this.recordSync('pull');
      this.syncStatus.set('synced');
      this.statusMessage.set(
        `Restored from Drive: ${summary.recipeCount} recipes, ${summary.inventoryCount} stocked bottles, ${summary.ratingCount} ratings.`
      );
      return true;
    } catch (err) {
      this.handleDriveError(err);
      return false;
    }
  }

  async mergeWithDrive(): Promise<boolean> {
    const token = await this.ensureValidToken(true);
    if (!token) return false;

    this.syncStatus.set('syncing');
    this.errorMessage.set(null);
    this.statusMessage.set('Merging local bar with Google Drive...');

    try {
      const file = await this.findRemoteFile(token);
      if (!file) {
        return await this.pushToDrive(false);
      }

      const remoteJson = await this.downloadRemoteJson(token, file.id);
      const merged = this.bar.mergeRemoteState(remoteJson);
      const updatedPayload = this.bar.exportBackupJson();
      const uploaded = await this.uploadRemoteJson(token, updatedPayload, file.id);

      this.remoteFile.set(uploaded);
      this.recordSync('merge');
      this.syncStatus.set('synced');
      this.statusMessage.set(
        `Merged & synced with Drive (+${merged.addedRecipes} recipes, +${merged.addedIngredients} ingredients, +${merged.addedInventory} stocked, +${merged.addedRatings} ratings).`
      );
      return true;
    } catch (err) {
      this.handleDriveError(err);
      return false;
    }
  }

  async smartSync(): Promise<boolean> {
    const token = await this.ensureValidToken(true);
    if (!token) return false;

    this.syncStatus.set('syncing');
    this.errorMessage.set(null);
    this.statusMessage.set('Checking Google Drive for updates...');

    try {
      const file = await this.findRemoteFile(token);
      this.remoteFile.set(file);

      if (!file) {
        return await this.pushToDrive(false);
      }

      const localUpdatedAt = this.bar.updatedAt();
      const localMs = localUpdatedAt ? Date.parse(localUpdatedAt) : 0;
      const remoteMs = file.modifiedTime ? Date.parse(file.modifiedTime) : 0;

      if (remoteMs > localMs + 1000) {
        return await this.pullFromDrive();
      }
      return await this.pushToDrive(false);
    } catch (err) {
      this.handleDriveError(err);
      return false;
    }
  }

  // =========================================================================
  // Drive REST API v3 helpers (protected/testable via fetch)
  // =========================================================================

  private async findRemoteFile(token: string): Promise<RemoteFileMeta | null> {
    const query = encodeURIComponent(
      `name='${BACKUP_FILE_NAME}' and trashed=false`
    );
    const url =
      `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder` +
      `&q=${query}&fields=files(id,name,modifiedTime,size)&orderBy=modifiedTime desc&pageSize=1`;

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    await this.assertOk(res, 'Failed to query Google Drive appDataFolder');
    const data = (await res.json()) as { files?: RemoteFileMeta[] };
    return data.files?.[0] ?? null;
  }

  private async downloadRemoteJson(
    token: string,
    fileId: string
  ): Promise<string> {
    const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      fileId
    )}?alt=media`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    await this.assertOk(res, 'Failed to download backup from Google Drive');
    return await res.text();
  }

  private async uploadRemoteJson(
    token: string,
    jsonText: string,
    existingFileId?: string
  ): Promise<RemoteFileMeta> {
    if (existingFileId) {
      const patchUrl =
        `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(
          existingFileId
        )}?uploadType=media&fields=id,name,modifiedTime,size`;
      const patchRes = await fetch(patchUrl, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json; charset=UTF-8',
        },
        body: jsonText,
      });

      if (patchRes.status !== 404) {
        await this.assertOk(patchRes, 'Failed to update backup on Google Drive');
        return (await patchRes.json()) as RemoteFileMeta;
      }
    }

    // Create new file in appDataFolder using multipart/related upload
    const boundary = `homebar_boundary_${Date.now()}`;
    const metadata = JSON.stringify({
      name: BACKUP_FILE_NAME,
      parents: ['appDataFolder'],
      mimeType: 'application/json',
    });

    const multipartBody =
      `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${metadata}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${jsonText}\r\n` +
      `--${boundary}--`;

    const createUrl =
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime,size';
    const createRes = await fetch(createUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    });
    await this.assertOk(createRes, 'Failed to create backup on Google Drive');
    return (await createRes.json()) as RemoteFileMeta;
  }

  private async assertOk(res: Response, fallbackMessage: string): Promise<void> {
    if (res.ok) return;
    if (res.status === 401) {
      this.clearToken();
      throw new Error(
        'Google Drive session expired. Click "Connect Google Drive" to sign in again.'
      );
    }
    let detail = '';
    try {
      const errJson = (await res.json()) as {
        error?: { message?: string };
      };
      detail = errJson?.error?.message ?? '';
    } catch {
      // Ignore non-JSON error body
    }
    throw new Error(
      detail ? `${fallbackMessage}: ${detail}` : `${fallbackMessage} (HTTP ${res.status})`
    );
  }

  // =========================================================================
  // GIS OAuth script & token lifecycle
  // =========================================================================

  private ensureGisLoaded(): Promise<void> {
    const g = (window as unknown as { google?: GoogleIdentityGlobal }).google;
    if (g?.accounts?.oauth2) {
      return Promise.resolve();
    }
    if (this.gisLoadPromise) {
      return this.gisLoadPromise;
    }

    this.gisLoadPromise = new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        `script[src="${GIS_SCRIPT_URL}"]`
      );
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener(
          'error',
          () => {
            this.gisLoadPromise = null;
            reject(
              new Error(
                'Failed to load Google Identity Services script. Check your internet connection or ad blocker.'
              )
            );
          },
          { once: true }
        );
        return;
      }

      const script = document.createElement('script');
      script.src = GIS_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        this.gisLoadPromise = null;
        reject(
          new Error(
            'Failed to load Google Identity Services script. Check your internet connection or ad blocker.'
          )
        );
      };
      document.head.appendChild(script);
    });

    return this.gisLoadPromise;
  }

  private requestAccessToken(
    clientId: string,
    promptMode: '' | 'consent' | 'select_account'
  ): Promise<StoredToken> {
    return new Promise<StoredToken>((resolve, reject) => {
      const g = (window as unknown as { google?: GoogleIdentityGlobal }).google;
      const oauth2 = g?.accounts?.oauth2;
      if (!oauth2) {
        reject(new Error('Google Identity Services did not initialize properly.'));
        return;
      }

      const client = oauth2.initTokenClient({
        client_id: clientId,
        scope: DRIVE_SCOPE,
        callback: (resp: GisTokenResponse) => {
          if (resp.error || !resp.access_token) {
            reject(
              new Error(
                resp.error_description ||
                  resp.error ||
                  'Authorization was cancelled or denied.'
              )
            );
            return;
          }
          const ttlSeconds = Number(resp.expires_in) || 3500;
          resolve({
            accessToken: resp.access_token,
            expiresAt: Date.now() + ttlSeconds * 1000,
            clientId,
          });
        },
        error_callback: (err) => {
          reject(
            new Error(
              err?.message ||
                'Sign-in popup was closed or blocked by the browser.'
            )
          );
        },
      });

      client.requestAccessToken({ prompt: promptMode });
    });
  }

  private getValidAccessToken(): string | null {
    const tok = this.tokenState();
    if (
      tok &&
      tok.clientId === this.config().clientId &&
      tok.expiresAt > Date.now() + 15_000
    ) {
      return tok.accessToken;
    }
    return null;
  }

  private async ensureValidToken(allowInteractive: boolean): Promise<string | null> {
    const existing = this.getValidAccessToken();
    if (existing) {
      return existing;
    }
    if (!allowInteractive) {
      return null;
    }
    const ok = await this.connect('');
    return ok ? this.getValidAccessToken() : null;
  }

  private handleDriveError(err: unknown): void {
    this.syncStatus.set('error');
    this.statusMessage.set(null);
    this.errorMessage.set(
      err instanceof Error ? err.message : 'Google Drive sync error.'
    );
  }

  private recordSync(action: 'push' | 'pull' | 'merge'): void {
    this.config.update((prev) => ({
      ...prev,
      lastSyncedAt: new Date().toISOString(),
      lastSyncAction: action,
    }));
  }

  private storeToken(token: StoredToken): void {
    this.tokenState.set(token);
    try {
      sessionStorage.setItem(TOKEN_SESSION_KEY, JSON.stringify(token));
    } catch {
      // Ignore sessionStorage restrictions
    }
  }

  private clearToken(): void {
    this.tokenState.set(null);
    try {
      sessionStorage.removeItem(TOKEN_SESSION_KEY);
    } catch {
      // Ignore
    }
  }

  private loadConfig(): GoogleDriveConfig {
    try {
      const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (!raw) {
        return {
          clientId: '',
          autoSync: true,
          lastSyncedAt: null,
          lastSyncAction: null,
        };
      }
      const parsed = JSON.parse(raw) as Partial<GoogleDriveConfig>;
      return {
        clientId: typeof parsed.clientId === 'string' ? parsed.clientId.trim() : '',
        autoSync: parsed.autoSync !== undefined ? Boolean(parsed.autoSync) : true,
        lastSyncedAt:
          typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
        lastSyncAction:
          parsed.lastSyncAction === 'push' ||
          parsed.lastSyncAction === 'pull' ||
          parsed.lastSyncAction === 'merge'
            ? parsed.lastSyncAction
            : null,
      };
    } catch {
      return {
        clientId: '',
        autoSync: true,
        lastSyncedAt: null,
        lastSyncAction: null,
      };
    }
  }

  private saveConfig(config: GoogleDriveConfig): void {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }

  private loadSessionToken(): StoredToken | null {
    try {
      const raw = sessionStorage.getItem(TOKEN_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<StoredToken>;
      if (
        typeof parsed.accessToken === 'string' &&
        typeof parsed.expiresAt === 'number' &&
        typeof parsed.clientId === 'string' &&
        parsed.expiresAt > Date.now() + 15_000
      ) {
        return parsed as StoredToken;
      }
      return null;
    } catch {
      return null;
    }
  }
}
