"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { TextAreaField } from "@/components/ui/Fields";
import { AuthInput } from "@/features/auth/components/AuthInputs";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { errorMessage } from "@/lib/error-message";
import {
  removeAvatar,
  updateProfile,
  uploadAvatar,
  type Profile,
} from "../services/profile.service";

const USERNAME = /^[A-Za-z0-9_.]{3,30}$/;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const BIO_MAX = 160;

const toValues = (profile: Profile) => ({
  firstName: profile.firstName ?? "",
  lastName: profile.lastName ?? "",
  username: profile.username,
  bio: profile.bio ?? "",
});

const outline =
  "inline-flex h-9 items-center rounded-lg border border-line bg-surface px-3.5 text-sm font-medium transition-colors hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-60";

export function ProfileForm({ initial }: { initial: Profile }) {
  const { refreshUser } = useAuth();

  const [baseline, setBaseline] = useState(toValues(initial));
  const [values, setValues] = useState(baseline);
  const [avatar, setAvatar] = useState(initial.avatar ?? null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const dirty = (Object.keys(values) as (keyof typeof values)[]).some(
    (key) => values[key].trim() !== baseline[key].trim(),
  );
  const usernameError =
    attempted && !USERNAME.test(values.username.trim())
      ? "Use 3 to 30 letters, numbers, dots or underscores."
      : undefined;
  const displayName =
    [values.firstName, values.lastName].filter(Boolean).join(" ").trim() ||
    values.username;

  useEffect(() => {
    if (!justSaved) return;
    const timer = setTimeout(() => setJustSaved(false), 3000);
    return () => clearTimeout(timer);
  }, [justSaved]);

  const set =
    (field: keyof typeof values) => (event: { target: { value: string } }) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      setJustSaved(false);
    };

  const onPhoto = async (file?: File) => {
    if (!file) return;
    setPhotoError("");
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
      setPhotoError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("The photo must be smaller than 2 MB.");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    setUploading(true);
    try {
      const updated = await uploadAvatar(file);
      setAvatar(updated.avatar ?? null);
      await refreshUser();
    } catch (cause) {
      setPhotoError(errorMessage(cause, "Could not upload the photo."));
    } finally {
      setPreview(null);
      URL.revokeObjectURL(url);
      setUploading(false);
    }
  };

  const onRemovePhoto = async () => {
    setPhotoError("");
    setUploading(true);
    try {
      await removeAvatar();
      setAvatar(null);
      await refreshUser();
    } catch (cause) {
      setPhotoError(errorMessage(cause, "Could not remove the photo."));
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setAttempted(true);
    if (!USERNAME.test(values.username.trim())) return;

    setSaving(true);
    setError("");
    try {
      const updated = await updateProfile({
        username: values.username.trim(),
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        bio: values.bio.trim(),
      });
      const next = toValues(updated);
      setBaseline(next);
      setValues(next);
      setAttempted(false);
      setJustSaved(true);
      await refreshUser();
    } catch (cause) {
      setError(errorMessage(cause, "Could not save your changes. Try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_16px_36px_-32px_rgba(28,39,56,0.35)]"
    >
      <section className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <div
          className={`shrink-0 transition-opacity ${uploading ? "opacity-50" : ""}`}
        >
          <Avatar name={displayName} src={preview ?? avatar} size={88} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold">{displayName}</p>
          <p className="truncate text-sm text-muted">@{values.username}</p>
          <p className="truncate text-sm text-muted">{initial.email}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className={outline}
            >
              {uploading ? "Working…" : "Change photo"}
            </button>
            {(avatar || preview) && (
              <button
                type="button"
                onClick={onRemovePhoto}
                disabled={uploading}
                className="h-9 rounded-lg px-3 text-sm font-medium text-muted transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
              >
                Remove
              </button>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              tabIndex={-1}
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void onPhoto(file);
              }}
            />
          </div>
          <p
            role={photoError ? "alert" : undefined}
            className={`mt-2 text-[13px] ${photoError ? "text-red-700" : "text-muted"}`}
          >
            {photoError || "JPG, PNG or WebP, up to 2 MB."}
          </p>
        </div>
      </section>

      <div className="space-y-5 border-t border-line p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <AuthInput
            label="First name"
            name="firstName"
            autoComplete="given-name"
            value={values.firstName}
            onChange={set("firstName")}
          />
          <AuthInput
            label="Last name"
            name="lastName"
            autoComplete="family-name"
            value={values.lastName}
            onChange={set("lastName")}
          />
        </div>
        <AuthInput
          label="Username"
          name="username"
          autoComplete="username"
          value={values.username}
          onChange={set("username")}
          error={usernameError}
        />
        <TextAreaField
          label="Bio"
          name="bio"
          rows={4}
          maxLength={BIO_MAX}
          value={values.bio}
          onChange={set("bio")}
          placeholder="Tell the community a little about yourself."
        />
        <AuthInput
          label="Email"
          name="email"
          type="email"
          value={initial.email}
          disabled
          readOnly
          className="disabled:bg-paper disabled:text-muted"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/60 px-6 py-4 sm:px-8">
        <p
          role="status"
          className={`flex items-center gap-1.5 text-sm ${justSaved ? "font-medium text-green-700" : "text-muted"}`}
        >
          {justSaved ? (
            <>
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-4 fill-none stroke-current stroke-2"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Changes saved
            </>
          ) : dirty ? (
            "You have unsaved changes"
          ) : (
            ""
          )}
        </p>
        <div className="flex items-center gap-2">
          {dirty && (
            <button
              type="button"
              onClick={() => {
                setValues(baseline);
                setAttempted(false);
                setError("");
              }}
              disabled={saving}
              className="h-10 rounded-lg px-4 text-sm font-medium text-muted transition-colors hover:text-ink disabled:opacity-60"
            >
              Discard
            </button>
          )}
          <button
            type="submit"
            disabled={!dirty || saving}
            className="h-10 rounded-lg bg-blue-strong px-5 text-sm font-medium text-white transition-colors hover:bg-blue disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="border-t border-line bg-red-50 px-6 py-3 text-sm text-red-700 sm:px-8"
        >
          {error}
        </p>
      )}
    </form>
  );
}
