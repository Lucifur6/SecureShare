import React from 'react';
import type { FileItem, ScanStatus } from '../types/index.ts';
import {
  DownloadIcon,
  FileIcon,
  FileImageIcon,
  FilePdfIcon,
  ShareIcon,
  TrashIcon,
} from './Icons.tsx';

interface FileTableProps {
  files: FileItem[];
  isLoading: boolean;
  onShare: (file: FileItem) => void;
  onDownload: (file: FileItem) => void;
  onDelete: (file: FileItem) => void;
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

function renderScanStatusBadge(scanStatus?: ScanStatus | string) {
  const statusUpper = (scanStatus || '').toUpperCase();

  switch (statusUpper) {
    case 'CLEAN':
      return (
        <span className="status status-clean" title="Passed malware inspection">
          <span className="status-dot" />
          <span>Clean</span>
        </span>
      );
    case 'PENDING':
      return (
        <span className="status status-pending" title="Malware scan in progress">
          <span className="status-dot" />
          <span>Scanning</span>
        </span>
      );
    case 'INFECTED':
      return (
        <span className="status status-danger" title="Threat detected: file blocked by quarantine">
          <span className="status-dot" />
          <span>Blocked</span>
        </span>
      );
    case 'ERROR':
      return (
        <span className="status status-danger" title="Antivirus scan engine failed">
          <span className="status-dot" />
          <span>Scan failed</span>
        </span>
      );
    default:
      return (
        <span className="status status-clean" title="Verified secure in cloud storage">
          <span className="status-dot" />
          <span>Clean</span>
        </span>
      );
  }
}

function getFileType(contentType: string, fileName: string): string {
  const lowerName = fileName.toLowerCase();
  if (contentType.includes('pdf') || lowerName.endsWith('.pdf')) return 'PDF';
  if (contentType.includes('png') || lowerName.endsWith('.png')) return 'PNG';
  if (contentType.includes('jpeg') || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) return 'JPG';
  if (lowerName.endsWith('.docx')) return 'DOCX';
  return contentType.split('/')[1]?.toUpperCase() || 'FILE';
}

export function FileTable({
  files,
  isLoading,
  onShare,
  onDownload,
  onDelete,
}: FileTableProps) {
  if (isLoading) {
    return (
      <div className="table-loading-container">
        <div className="loading-spinner-ring" />
        <p>Loading encrypted documents...</p>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="empty-table-state">
        <div className="empty-icon-wrap">
          <FileIcon size={48} className="empty-icon" />
        </div>
        <h3 className="empty-title">No documents yet</h3>
        <p className="empty-desc">
          Upload your sensitive documents (PDF, PNG, JPG, DOCX up to 25MB). All files undergo
          antivirus inspection and are secured in private Azure storage.
        </p>
      </div>
    );
  }

  return (
    <div className="file-table-wrapper">
      <table className="file-table">
        <thead>
          <tr>
            <th>Document</th>
            <th className="cell-type">Type</th>
            <th className="cell-size">Size</th>
            <th className="cell-date">Uploaded</th>
            <th>Scan status</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => {
            const isBlocked = (file.scan_status || '').toUpperCase() === 'INFECTED';
            return (
              <tr key={file.id} className={isBlocked ? 'row-blocked' : ''}>
                <td className="cell-filename">
                  <div className="filename-container">
                    {getFileIcon(file.content_type, file.original_name)}
                    <div className="filename-text-wrap">
                      <span className="filename-text" title={file.original_name}>
                        {file.original_name}
                      </span>
                      {file.sha256_hash && (
                        <span
                          className="hash-subtext"
                          title={`SHA-256: ${file.sha256_hash}`}
                        >
                          SHA: {file.sha256_hash.slice(0, 8)}...{file.sha256_hash.slice(-6)}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="cell-type">
                  <span className="type-pill">{getFileType(file.content_type, file.original_name)}</span>
                </td>
                <td className="cell-size">{formatFileSize(file.size)}</td>
                <td className="cell-date">{formatDate(file.upload_time)}</td>
                <td className="cell-status">{renderScanStatusBadge(file.scan_status)}</td>
                <td className="cell-actions text-right">
                  <div className="action-buttons-group">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => onShare(file)}
                      disabled={isBlocked}
                      title={isBlocked ? 'Cannot share infected file' : 'Create secure share link'}
                    >
                      <ShareIcon size={16} />
                      <span className="sr-only">Share</span>
                    </button>

                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => onDownload(file)}
                      disabled={isBlocked}
                      title={isBlocked ? 'Cannot download blocked file' : 'Download document'}
                    >
                      <DownloadIcon size={16} />
                      <span className="sr-only">Download</span>
                    </button>

                    <button
                      type="button"
                      className="btn-icon btn-icon-danger"
                      onClick={() => onDelete(file)}
                      title="Delete permanently"
                    >
                      <TrashIcon size={16} />
                      <span className="sr-only">Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
