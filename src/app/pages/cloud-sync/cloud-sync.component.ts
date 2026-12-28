import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BarStateService } from '../../services/bar-state.service';
import { GoogleDriveSyncService } from '../../services/google-drive-sync.service';

@Component({
  selector: 'app-cloud-sync',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cloud-sync.component.html',
  styleUrl: './cloud-sync.component.scss',
})
export class CloudSyncComponent implements OnInit {
  readonly bar = inject(BarStateService);
  readonly drive = inject(GoogleDriveSyncService);

  readonly clientIdDraft = signal(this.drive.clientId());
  readonly copiedOrigin = signal(false);
  readonly currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';

  readonly ratingCount = computed(
    () => Object.keys(this.bar.ratings()).length
  );

  readonly clientIdDirty = computed(
    () => this.clientIdDraft().trim() !== this.drive.clientId()
  );

  ngOnInit(): void {
    if (this.drive.isConnected() && !this.drive.remoteFile()) {
      void this.drive.refreshRemoteMetadata();
    }
  }

  saveClientId(): void {
    this.drive.setClientId(this.clientIdDraft());
  }

  clearClientId(): void {
    this.clientIdDraft.set('');
    this.drive.setClientId('');
  }

  async copyOrigin(): Promise<void> {
    if (!this.currentOrigin) return;
    try {
      await navigator.clipboard.writeText(this.currentOrigin);
      this.copiedOrigin.set(true);
      setTimeout(() => this.copiedOrigin.set(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  async connect(switchAccount = false): Promise<void> {
    if (this.clientIdDirty()) {
      this.saveClientId();
    }
    await this.drive.connect(switchAccount ? 'select_account' : '');
  }

  async confirmPull(): Promise<void> {
    const ok = window.confirm(
      'Replace your local bar, recipes, and ratings on this browser with the backup stored in Google Drive?'
    );
    if (ok) {
      await this.drive.pullFromDrive();
    }
  }

  formatTimestamp(iso: string | null | undefined): string {
    if (!iso) return 'Never';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString();
  }

  formatFileSize(bytesStr: string | undefined): string {
    const bytes = Number(bytesStr);
    if (!Number.isFinite(bytes) || bytes <= 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
}
