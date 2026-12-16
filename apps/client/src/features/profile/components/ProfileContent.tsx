"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";
import { getProfile, type Profile } from "../services/profile.service";
import { AccountShell, PanelSkeleton } from "./AccountShell";
import { ProfileForm } from "./ProfileForm";

function ProfileLoader() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let active = true;
    getProfile()
      .then((data) => active && setProfile(data))
      .catch(() => {
        if (active && user)
          setProfile({
            id: user.id,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            avatar: user.avatar,
            bio: "",
          });
      });
    return () => {
      active = false;
    };
  }, [user]);

  return profile ? <ProfileForm initial={profile} /> : <PanelSkeleton />;
}

export function ProfileContent() {
  const { ready } = useRequireAuth();

  return (
    <AccountShell
      title="Profile"
      description="How you appear to the community on IdeaHub."
    >
      {ready ? <ProfileLoader /> : <PanelSkeleton />}
    </AccountShell>
  );
}
