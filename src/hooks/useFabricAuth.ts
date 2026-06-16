import { useState, useEffect, useCallback } from 'react';
import { ensureSignedInWithFabric, initEmbeddedAuth } from '@microsoft/rayfin-auth-provider-fabric';
import { client } from '../lib/client.js';

const fabricOptions = {
  workspaceId: import.meta.env.VITE_FABRIC_WORKSPACE_ID,
  projectId: import.meta.env.VITE_FABRIC_ITEM_ID,
  fabricPortalUrl: import.meta.env.VITE_FABRIC_PORTAL_URL,
  returnOrigin: window.location.origin,
};

export function useFabricAuth() {
  const [session, setSession] = useState(client.auth.getSession());
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = client.auth.onSessionChange((s) => setSession(s ?? client.auth.getSession()));

    initEmbeddedAuth(client.auth, fabricOptions)
      .then((embeddedSession) => {
        if (embeddedSession) setSession(embeddedSession);
      })
      .finally(() => setInitializing(false));

    return unsubscribe;
  }, []);

  const signIn = useCallback(async () => {
    const result = await ensureSignedInWithFabric(client.auth, fabricOptions);
    setSession(result);
    return result;
  }, []);

  const signOut = useCallback(async () => {
    await client.auth.signOut();
    setSession(client.auth.getSession());
  }, []);

  return {
    session,
    initializing,
    signIn,
    signOut,
    isAuthenticated: session?.isAuthenticated ?? false,
  };
}
