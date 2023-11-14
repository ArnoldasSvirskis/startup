
interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string;
    readonly VITE_PIRAL_FEED_URL?: string;
    readonly VITE_PIRAL_FEED_KEY?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}


