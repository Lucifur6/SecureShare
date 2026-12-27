import React, { useCallback, useEffect, useState } from 'react';
import { updateUserProfile } from '../api/apiClient.ts';
import { useAuth } from '../auth/useAuth.ts';
import {
  CloseIcon,
  LockIcon,
  ShieldCheckIcon,
  UserIcon,
} from './Icons.tsx';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ProfileModalDialogProps {
  onClose: () => void;
}

function ProfileModalDialog({ onClose }: ProfileModalDialogProps) {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState<string>(() => user?.name || '');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const handleClose = useCallback(() => {
    if (isSaving) return;
    setError(null);
    setSuccessNotice(null);
    onClose();
  }, [isSaving, onClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSaving, handleClose]);

  if (!user) {
    return null;
  }

  const trimmedName = name.trim();
  const isNameChanged = trimmedName !== user.name;
  const isNameValid = trimmedName.length >= 2 && trimmedName.length <= 100;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isNameValid || isSaving) return;

    setIsSaving(true);
    setError(null);
    setSuccessNotice(null);

    try {
      const updated = await updateUserProfile({ name: trimmedName });
      updateUser({ name: updated.name });
      setSuccessNotice('Profile display name updated successfully.');
      setTimeout(() => {
        handleClose();
      }, 1200);
    } catch (err: unknown) {
      const errorObj = err as Error;
      setError(errorObj.message || 'Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="modal-card profile-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <UserIcon size={18} />
            </div>
            <div>
              <h2 id="profile-modal-title" className="modal-title">
                Profile
              </h2>
              <p className="modal-subtitle">View your account details and update your display name.</p>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={handleClose}
            disabled={isSaving}
            aria-label="Close dialog"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body profile-modal-body">
          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          {successNotice && (
            <div className="alert alert-success" role="status">
              <ShieldCheckIcon size={18} />
              <span>{successNotice}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="profile-email">
              Email address
            </label>
            <div className="input-with-icon-wrap">
              <input
                id="profile-email"
                type="email"
                className="form-input form-input-disabled password-input"
                value={user.email}
                disabled
                readOnly
                aria-readonly="true"
              />
              <div
                className="input-icon-btn"
                title="Email is permanent and cannot be modified"
                aria-hidden="true"
              >
                <LockIcon size={16} />
              </div>
            </div>
            <p className="form-helper-text">
              Registered email address is immutable and cannot be changed for security &amp;
              zero-trust access control.
            </p>
          </div>

          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label" htmlFor="profile-name">
              Display name
            </label>
            <input
              id="profile-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alice Smith"
              minLength={2}
              maxLength={100}
              required
              disabled={isSaving}
              autoFocus
            />
            <p className="form-helper-text">
              Between 2 and 100 characters. Visible to recipients on shared documents.
            </p>
          </div>

          <div className="account-meta-box">
            <div className="account-meta-row">
              <span>Account status</span>
              <strong>Active</strong>
            </div>
            <div className="account-meta-row">
              <span>Authentication</span>
              <strong>Local DB (Argon2id)</strong>
            </div>
            {user.id && (
              <div className="account-meta-row">
                <span>User ID</span>
                <span className="mono-id">
                  {user.id.slice(0, 8)}...{user.id.slice(-6)}
                </span>
              </div>
            )}
          </div>

          <div className="modal-footer" style={{ marginTop: '1.1rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving || !isNameValid || !isNameChanged}
            >
              {isSaving ? (
                <>
                  <span className="btn-spinner" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save changes</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  if (!isOpen) return null;
  return <ProfileModalDialog onClose={onClose} />;
}
