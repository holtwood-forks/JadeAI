'use client';

import { createContext, useContext, useEffect } from 'react';
import { useSettingsStore } from '@/stores/settings-store';
import type { AIProvider } from '@/lib/ai/shared';

interface RuntimeConfig {
  authEnabled: boolean;
  desktop: boolean;

  githubRepo: string;
  siteUrl: string;
  aiServerConfigured: boolean;
  aiServerProvider: AIProvider;
  aiServerBaseURL: string;
  aiServerModel: string;

  singleUser: boolean;
  recruitEnabled: boolean;
}


const DEFAULT_GITHUB_REPO = 'build-workbench/JadeAI';
const DEFAULT_SITE_URL = 'http://localhost:3000';

const RuntimeConfigContext = createContext<RuntimeConfig>({
  authEnabled: false,
  desktop: false,
  githubRepo: DEFAULT_GITHUB_REPO,
  siteUrl: DEFAULT_SITE_URL,
  aiServerConfigured: false,
  aiServerProvider: 'openai',
  aiServerBaseURL: 'https://api.openai.com/v1',
  aiServerModel: 'gpt-4o',
  singleUser: false,
  recruitEnabled: true,
});

export function RuntimeConfigProvider({
  children,
  authEnabled,
  desktop,

  githubRepo,
  siteUrl,
  aiServerConfigured,
  aiServerProvider,
  aiServerBaseURL,
  aiServerModel,

  singleUser,
  recruitEnabled,
}: {
  children: React.ReactNode;
  authEnabled: boolean;
  desktop: boolean;

  githubRepo: string;
  siteUrl: string;
  aiServerConfigured: boolean;
  aiServerProvider: AIProvider;
  aiServerBaseURL: string;
  aiServerModel: string;

  singleUser: boolean;
  recruitEnabled: boolean;
}) {
  const setServerAIConfig = useSettingsStore((s) => s.setServerAIConfig);

  useEffect(() => {
    setServerAIConfig({
      configured: aiServerConfigured,
      provider: aiServerProvider,
      baseURL: aiServerBaseURL,
      model: aiServerModel,
    });
  }, [aiServerConfigured, aiServerProvider, aiServerBaseURL, aiServerModel, setServerAIConfig]);

  return (

    <RuntimeConfigContext.Provider
      value={{
        authEnabled,
        desktop,
        githubRepo,
        siteUrl,
        aiServerConfigured,
        aiServerProvider,
        aiServerBaseURL,
        aiServerModel,
        singleUser,
        recruitEnabled,
      }}
    >
      {children}
    </RuntimeConfigContext.Provider>
  );
}

export function useRuntimeConfig() {
  return useContext(RuntimeConfigContext);
}
