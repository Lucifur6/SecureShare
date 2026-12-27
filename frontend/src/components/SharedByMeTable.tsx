import React from 'react';
import type { FileItem, ShareResponse } from '../types/index.ts';
import {
  BanIcon,
  FileIcon,
  FileImageIcon,
  FilePdfIcon,
  ShareIcon,
} from './Icons.tsx';

interface SharedByMeTableProps {
  shares: ShareResponse[];
  files: FileItem[];
  isLoading: boolean;
  onRevoke: (share: ShareResponse) => Promise<void>;
  revokingId?: string | null;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return dateStr;
  }
}

function getFileIcon(fileName: string): React.ReactElement {
  const lowerName = fileName.toLowerCase();
  if (lowerName.endsWith('.pdf')) {
    return <FilePdfIcon className="file-icon-pdf" size={18} />;
  }
  if (
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg')
  ) {
    return <FileImageIcon className="file-icon-image" size={18} />;
  }
  return <FileIcon className="file-icon-default" size={18} />;
}

export function SharedByMeTable({
  shares,
  files,
  isLoading,
  onRevoke,
  revokingId,
}: SharedByMeTableProps) {
  if (isLoading) {
    return (
      <div className="table-loading-container">
        <div className="loading-spinner-ring" />
        <p>Loading access grants...</p>
      </div>
    );
  }

  if (shares.length === 0) {
    return (
      <div className="empty-table-state">
        <div className="empty-icon-wrap">
          <ShareIcon size={32} className="empty-icon" />
        </div>
        <h3 className="empty-title">Nothing shared yet</h3>
        <p className="empty-desc">
          You have not shared any documents yet. Click share on any file in your document list to
          create a recipient-bound, time-limited access grant.
        </p>
      </div>
    );
  }

  const handleRevokeClick = (share: ShareResponse) => {
    const docName =
      share.file_name ||
      files.find((f) => f.id === share.file_id)?.original_name ||
      'this document';

    const confirmed = window.confirm(
      `Are you sure you want to revoke access for ${share.recipient_email} to "${docName}"?\n\nThe recipient will immediately lose all permissions to view or download this document. The original file will not be affected.`
    );

    if (confirmed) {
      onRevoke(share);
    }
  };

  return (
    <div className="share-ledger-list">
      {shares.map((share) => {
        const isCurrentlyRevoking = revokingId === share.id;
        const docName =
          share.file_name ||
          files.find((f) => f.id === share.file_id)?.original_name ||
          `Document (${share.file_id.slice(0, 8)})`;
        const isRevoked = share.status === 'REVOKED';
        const isExhausted = share.status === 'EXHAUSTED';
        const isExpired = share.status === 'EXPIRED';
        const isActive = share.status === 'ACTIVE';

        const quotaPercent =
          share.max_downloads > 0
            ? Math.min(100, Math.round((share.download_count / share.max_downloads) * 100))
            : 0;

        return (
          <article
            key={share.id}
            className={`grant-card ${isRevoked ? 'grant-revoked' : ''}`}
          >
            <div className="grant-card-top">
              <div className="grant-file">
                {getFileIcon(docName)}
                <div className="filename-text-wrap">
                  <span className="filename-text" title={docName}>
                    {docName}
                  </span>
                  <span className="hash-subtext">Prefix: {share.token_prefix}***</span>
                </div>
              </div>
              <div className="cell-status">
                {isActive && (
                  <span className="status status-clean">
                    <span className="status-dot" />
                    <span>Active</span>
                  </span>
                )}
                {isRevoked && (
                  <span className="status status-revoked">
                    <span className="status-dot" />
                    <span>Revoked</span>
                  </span>
                )}
                {isExhausted && (
                  <span className="status status-warning">
                    <span className="status-dot" />
                    <span>Exhausted</span>
                  </span>
                )}
                {isExpired && (
                  <span className="status status-warning">
                    <span className="status-dot" />
                    <span>Expired</span>
                  </span>
                )}
              </div>
            </div>

            <div className="grant-route">
              <strong>{share.recipient_email}</strong>
            </div>

            <div className="grant-meter">
              <div className="grant-meter-label">
                <span>
                  {isRevoked && share.revoked_at
                    ? `Revoked ${formatDate(share.revoked_at)}`
                    : `Expires ${formatDate(share.expires_at)}`}
                </span>
                <span>
                  {share.download_count} / {share.max_downloads} used
                </span>
              </div>
              <div
                className="grant-meter-track"
                role="progressbar"
                aria-label={`Download quota for ${docName}`}
                aria-valuemin={0}
                aria-valuemax={share.max_downloads}
                aria-valuenow={share.download_count}
              >
                <div className="grant-meter-fill" style={{ width: `${quotaPercent}%` }} />
                <div className="grant-meter-ticks" />
              </div>
            </div>

            <div className="grant-card-foot">
              <span className="grant-id">Shared {formatDate(share.created_at)}</span>
              {isRevoked ? (
                <span className="grant-revoked-label">Access revoked</span>
              ) : (
                <button
                  type="button"
                  className="btn btn-danger btn-sm grant-revoke-btn"
                  onClick={() => handleRevokeClick(share)}
                  disabled={isCurrentlyRevoking}
                  title={`Revoke access for ${share.recipient_email}`}
                >
                  {isCurrentlyRevoking ? (
                    <>
                      <span className="btn-spinner" />
                      <span>Revoking...</span>
                    </>
                  ) : (
                    <>
                      <BanIcon size={13} />
                      <span>Revoke access</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
