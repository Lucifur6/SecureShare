import { useCallback, useEffect, useState } from 'react';
import {
  deleteFile,
  downloadSharedWithMeFile,
  getFileDetails,
  getFiles,
  getSharedWithMe,
  listShares,
  revokeShare,
  triggerFileDownload,
} from '../api/apiClient.ts';
import { useAuth } from '../auth/useAuth.ts';
import { FileTable } from '../components/FileTable.tsx';
import {
  CloseIcon,
  RefreshIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  UploadCloudIcon,
} from '../components/Icons.tsx';
import { Navbar } from '../components/Navbar.tsx';
import { ShareModal } from '../components/ShareModal.tsx';
import { SharedByMeTable } from '../components/SharedByMeTable.tsx';
import { SharedWithMeTable } from '../components/SharedWithMeTable.tsx';
import { UploadModal } from '../components/UploadModal.tsx';
import type { FileItem, SharedWithMeItem, ShareResponse } from '../types/index.ts';

export function DashboardPage() {
  const { user } = useAuth();

  // My uploaded files state
  const [files, setFiles] = useState<FileItem[]>([]);
  const [totalFiles, setTotalFiles] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Outgoing shares state (Shared by me)
  const [outgoingShares, setOutgoingShares] = useState<ShareResponse[]>([]);
  const [totalOutgoingShares, setTotalOutgoingShares] = useState<number>(0);
  const [isSharesLoading, setIsSharesLoading] = useState<boolean>(true);
  const [revokingShareId, setRevokingShareId] = useState<string | null>(null);

  // Shared with me state
  const [sharedDocs, setSharedDocs] = useState<SharedWithMeItem[]>([]);
  const [totalShared, setTotalShared] = useState<number>(0);
  const [isSharedLoading, setIsSharedLoading] = useState<boolean>(true);
  const [downloadingShareId, setDownloadingShareId] = useState<string | null>(null);

  // Modals state
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [shareTargetFile, setShareTargetFile] = useState<FileItem | null>(null);

  // Operation feedback
  const [actionNotice, setActionNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchFiles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getFiles(0, 100);
      setFiles(response.files);
      setTotalFiles(response.total);
    } catch (err: unknown) {
      const errorObj = err as Error;
      setError(errorObj.message || 'Unable to load documents from backend.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchOutgoingShares = useCallback(async () => {
    setIsSharesLoading(true);
    try {
      const response = await listShares();
      setOutgoingShares(response.shares);
      setTotalOutgoingShares(response.total);
    } catch {
      // Non-blocking
      setOutgoingShares([]);
      setTotalOutgoingShares(0);
    } finally {
      setIsSharesLoading(false);
    }
  }, []);

  const fetchSharedDocs = useCallback(async () => {
    setIsSharedLoading(true);
    try {
      const response = await getSharedWithMe(0, 100);
      setSharedDocs(response.documents);
      setTotalShared(response.total);
    } catch {
      // Non-blocking for dashboard
      setSharedDocs([]);
      setTotalShared(0);
    } finally {
      setIsSharedLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setActionNotice(null);
    await Promise.all([fetchFiles(), fetchOutgoingShares(), fetchSharedDocs()]);
  }, [fetchFiles, fetchOutgoingShares, fetchSharedDocs]);

  useEffect(() => {
    let mounted = true;
    Promise.all([getFiles(0, 100), listShares(), getSharedWithMe(0, 100)])
      .then(([filesRes, sharesRes, sharedRes]) => {
        if (mounted) {
          setFiles(filesRes.files);
          setTotalFiles(filesRes.total);
          setOutgoingShares(sharesRes.shares);
          setTotalOutgoingShares(sharesRes.total);
          setSharedDocs(sharedRes.documents);
          setTotalShared(sharedRes.total);
          setIsLoading(false);
          setIsSharesLoading(false);
          setIsSharedLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (mounted) {
          const errorObj = err as Error;
          setError(errorObj.message || 'Unable to load documents from backend.');
          setIsLoading(false);
          setIsSharesLoading(false);
          setIsSharedLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleDownload = async (file: FileItem) => {
    try {
      setActionNotice({ type: 'success', message: `Preparing secure download for ${file.original_name}...` });
      // Fetch fresh short-lived SAS download URL from file details endpoint
      const details = await getFileDetails(file.id);
      await triggerFileDownload(details.download_url, details.original_name);
      setActionNotice({ type: 'success', message: `Downloaded ${file.original_name}` });
    } catch (err: unknown) {
      const errorObj = err as Error;
      setActionNotice({
        type: 'error',
        message: errorObj.message || `Failed to download ${file.original_name}`,
      });
    }
  };

  const handleSharedDownload = async (item: SharedWithMeItem) => {
    try {
      setDownloadingShareId(item.share_id);
      setActionNotice({
        type: 'success',
        message: `Evaluating zero-trust policy gates and generating download for ${item.file_name}...`,
      });
      const res = await downloadSharedWithMeFile(item.share_id);
      await triggerFileDownload(res.download_url, res.file_name);
      setActionNotice({
        type: 'success',
        message: `Successfully downloaded ${res.file_name}`,
      });
      fetchSharedDocs();
    } catch (err: unknown) {
      const errorObj = err as Error;
      setActionNotice({
        type: 'error',
        message: errorObj.message || `Failed to download ${item.file_name}`,
      });
    } finally {
      setDownloadingShareId(null);
    }
  };

  const handleRevokeShare = async (share: ShareResponse) => {
    try {
      setRevokingShareId(share.id);
      await revokeShare(share.id);
      // Immediately update local UI state to reflect REVOKED
      setOutgoingShares((prev) =>
        prev.map((s) =>
          s.id === share.id
            ? {
                ...s,
                status: 'REVOKED',
                revoked_at: new Date().toISOString(),
              }
            : s
        )
      );
      setActionNotice({
        type: 'success',
        message: `Successfully revoked access for ${share.recipient_email}. They can no longer download or view the document.`,
      });
      fetchOutgoingShares();
    } catch (err: unknown) {
      const errorObj = err as Error;
      setActionNotice({
        type: 'error',
        message: errorObj.message || `Failed to revoke access for ${share.recipient_email}`,
      });
    } finally {
      setRevokingShareId(null);
    }
  };

  const handleDelete = async (file: FileItem) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${file.original_name}"? This will delete the encrypted blob from storage and revoke all active share links.`
    );
    if (!confirmed) return;

    try {
      await deleteFile(file.id);
      setActionNotice({ type: 'success', message: `Permanently deleted ${file.original_name}` });
      fetchFiles();
    } catch (err: unknown) {
      const errorObj = err as Error;
      setActionNotice({
        type: 'error',
        message: errorObj.message || `Failed to delete ${file.original_name}`,
      });
    }
  };

  // Compute total bytes for quick stats
  const totalBytes = files.reduce((acc, f) => acc + (f.size || 0), 0);
  const useKilobytes = totalBytes > 0 && totalBytes < 1024 * 1024;
  const totalSizeLabel = totalBytes === 0
    ? '0.0'
    : (useKilobytes ? totalBytes / 1024 : totalBytes / (1024 * 1024)).toFixed(1);
  const totalSizeUnit = useKilobytes ? 'KB' : 'MB';
  const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
  const storagePercent = totalBytes > 0
    ? Math.min(100, (totalBytes / MAX_UPLOAD_BYTES) * 100)
    : 0;

  return (
    <div className="dashboard-layout">
      <Navbar />

      <main className="dashboard-main">
        <div className="dashboard-container">
          <div className="dashboard-header">
            <div>
              <h1 className="dashboard-title">Document security center</h1>
              <p className="dashboard-subtitle">
                Welcome, <strong>{user?.name}</strong>. Manage your encrypted documents and access
                grants with zero-trust local verification.
              </p>
            </div>

            <div className="dashboard-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={refreshAll}
                disabled={isLoading || isSharesLoading || isSharedLoading}
                title="Refresh document lists"
              >
                <RefreshIcon size={16} />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setIsUploadOpen(true)}
              >
                <UploadCloudIcon size={17} />
                <span>Upload document</span>
              </button>
            </div>
          </div>

          <section className="stats-strip" aria-label="Document summary">
            <div className="stat-cell">
              <span className="stat-label">My documents</span>
              <span className="stat-value">{totalFiles}</span>
              <span className="stat-caption">Files stored securely</span>
            </div>
            <div className="stat-cell">
              <span className="stat-label">Shared by me</span>
              <span className="stat-value">{totalOutgoingShares}</span>
              <span className="stat-caption">Access grants created</span>
            </div>
            <div className="stat-cell">
              <span className="stat-label">Shared with me</span>
              <span className="stat-value">{totalShared}</span>
              <span className="stat-caption">Documents received</span>
            </div>
            <div className="stat-cell stat-cell-storage">
              <span className="stat-label">Storage used</span>
              <span className="stat-value">
                {totalSizeLabel}
                <span className="stat-unit">{totalSizeUnit}</span>
              </span>
              <div
                className="usage-meter"
                role="progressbar"
                aria-label="Storage used relative to the 25 MB single-file limit"
                aria-valuemin={0}
                aria-valuemax={MAX_UPLOAD_BYTES}
                aria-valuenow={totalBytes}
              >
                <div className="usage-meter-fill" style={{ width: `${storagePercent}%` }} />
              </div>
              <span className="stat-caption">25 MB per-file limit</span>
            </div>
          </section>

          {actionNotice && (
            <div
              className={`alert ${actionNotice.type === 'success' ? 'alert-success' : 'alert-error'}`}
              role="status"
            >
              {actionNotice.type === 'success' ? (
                <ShieldCheckIcon size={18} />
              ) : (
                <ShieldAlertIcon size={18} />
              )}
              <span>{actionNotice.message}</span>
              <button
                type="button"
                className="notice-dismiss"
                onClick={() => setActionNotice(null)}
                aria-label="Dismiss notification"
              >
                <CloseIcon size={16} />
              </button>
            </div>
          )}

          {error && (
            <div className="alert alert-error" role="alert">
              <ShieldAlertIcon size={20} />
              <div className="alert-content-wrap">
                <span>{error}</span>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary retry-btn"
                  onClick={refreshAll}
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          <div className="dashboard-workspace">
            <div className="dashboard-column-left">
              <section className="table-card file-log-panel">
                <div className="table-card-header">
                  <div>
                    <h2 className="table-card-title">My encrypted documents</h2>
                    <p className="panel-desc">Upload, share, download or delete your documents.</p>
                  </div>
                  <span className="table-count-badge">{totalFiles} {totalFiles === 1 ? 'item' : 'items'}</span>
                </div>

                <FileTable
                  files={files}
                  isLoading={isLoading}
                  onShare={(file) => setShareTargetFile(file)}
                  onDownload={handleDownload}
                  onDelete={handleDelete}
                />
              </section>

              <section className="table-card shared-with-me-panel">
                <div className="table-card-header">
                  <div>
                    <h2 className="table-card-title">Shared with me</h2>
                    <p className="panel-desc">
                      Documents shared with your account by other users.
                    </p>
                  </div>
                  <span className="table-count-badge">{totalShared} shared</span>
                </div>

                <SharedWithMeTable
                  items={sharedDocs}
                  isLoading={isSharedLoading}
                  onDownload={handleSharedDownload}
                  downloadingId={downloadingShareId}
                />
              </section>
            </div>

            <aside className="table-card share-ledger-panel">
              <div className="table-card-header">
                <div>
                  <h2 className="table-card-title">Shared by me</h2>
                  <p className="panel-desc">
                    Revoke a recipient's access at any time without deleting the file.
                  </p>
                </div>
                <span className="table-count-badge">{totalOutgoingShares} {totalOutgoingShares === 1 ? 'grant' : 'grants'}</span>
              </div>

              <SharedByMeTable
                shares={outgoingShares}
                files={files}
                isLoading={isSharesLoading}
                onRevoke={handleRevokeShare}
                revokingId={revokingShareId}
              />
            </aside>
          </div>
        </div>
      </main>

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSuccess={() => {
          fetchFiles();
        }}
      />

      {/* Share Modal */}
      <ShareModal
        isOpen={Boolean(shareTargetFile)}
        file={shareTargetFile}
        onClose={() => setShareTargetFile(null)}
        onSuccess={() => {
          fetchOutgoingShares();
        }}
      />
    </div>
  );
}
