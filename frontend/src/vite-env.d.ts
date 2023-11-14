
interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string;
    readonly VITE_PIRAL_FEED_URL?: string;
    readonly VITE_PIRAL_FEED_KEY?: string;
    readonly VITE_AGUI_RUNTIME_URL?: string;
    readonly DEV?: string;
    readonly VITE_AGENT_NAME?: string;

}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}


