import React from 'react';
import type { SharedWithMeItem } from '../types/index.ts';
import {
  DownloadIcon,
  FileIcon,
  FileImageIcon,
  FilePdfIcon,
  UsersIcon,
} from './Icons.tsx';

interface SharedWithMeTableProps {
  items: SharedWithMeItem[];
  isLoading: boolean;
  onDownload: (item: SharedWithMeItem) => void;
  downloadingId?: string | null;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function formatDate(dateStr: string): string {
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

function getFileIcon(contentType: string, fileName: string): React.ReactElement {
  const lowerName = fileName.toLowerCase();
  if (contentType.includes('pdf') || lowerName.endsWith('.pdf')) {
    return <FilePdfIcon className="file-icon-pdf" size={20} />;
  }
  if (
    contentType.startsWith('image/') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg')
  ) {
    return <FileImageIcon className="file-icon-image" size={20} />;
  }
  return <FileIcon className="file-icon-default" size={20} />;
}

export function SharedWithMeTable({
  items,
  isLoading,
  onDownload,
  downloadingId,
}: SharedWithMeTableProps) {
  if (isLoading) {
    return (
      <div className="table-loading-container">
        <div className="loading-spinner-ring" />
        <p>Loading documents shared with you...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty-table-state">
        <div className="empty-icon-wrap">
          <UsersIcon size={28} className="empty-icon" />
        </div>
        <h3 className="empty-title">Nothing shared with you yet</h3>
        <p className="empty-desc">
          When another SecureShare user shares an encrypted document with your registered email,
          it will appear here for direct zero-trust download.
        </p>
      </div>
    );
  }

  return (
    <div className="received-list">
      {items.map((item) => {
        const isCurrentlyDownloading = downloadingId === item.share_id;
        const isExpired = item.status === 'EXPIRED';
        const isAvailable = item.can_download && item.remaining_downloads > 0 && !isExpired;

        return (
          <article
            key={item.share_id}
            className={`received-row ${!isAvailable ? 'received-unavailable' : ''}`}
          >
            <div className="received-icon" aria-hidden="true">
              {getFileIcon(item.content_type, item.file_name)}
            </div>

            <div className="received-main">
              <div className="received-top">
                <span className="received-name" title={item.file_name}>
                  {item.file_name}
                </span>
              </div>
              <p className="received-from" title={item.sender_email}>
                From <strong>{item.sender_name}</strong> · {item.sender_email}
              </p>
              <div className="received-tags">
                <span className="meta-chip">{formatFileSize(item.size)}</span>
                <span className="meta-chip">Shared {formatDate(item.shared_at)}</span>
                <span className={`meta-chip ${isExpired ? 'chip-danger' : ''}`}>
                  {isExpired ? 'Expired' : `Expires ${formatDate(item.expires_at)}`}
                </span>
                <span className="meta-chip">
                  {item.remaining_downloads > 0
                    ? `${item.remaining_downloads} of ${item.max_downloads} downloads left`
                    : 'No downloads left'}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-sm received-download"
              onClick={() => onDownload(item)}
              disabled={!isAvailable || isCurrentlyDownloading}
              title={
                !isAvailable
                  ? 'Download quota reached or share expired'
                  : 'Download secured document'
              }
            >
              {isCurrentlyDownloading ? (
                <>
                  <span className="btn-spinner" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <DownloadIcon size={14} />
                  <span>Download</span>
                </>
              )}
            </button>
          </article>
        );
      })}
    </div>
  );
}
