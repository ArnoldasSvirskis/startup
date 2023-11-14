import * as React from "react";
import {BaseComponentProps} from "@energus/ennerio-shell";

export const ChatBot: React.FC<BaseComponentProps> = ({ piral }) => {
    const [token, setToken] = React.useState<string | null>(null);

    React.useEffect(() => {
        let mounted = true;

        piral.getAccessToken?.().then(t => {
            if (mounted) {
                setToken(t ?? null);
            }
        });

        return () => {
            mounted = false;
        };
    }, [piral]);

    return (
        <div className="h-full flex flex-col p-2">
            <div className="font-medium mb-2">
                This is my chat bot
            </div>
            <div>AccessToken:</div>
            <div
                className="text-xs whitespace-pre-wrap"
                style={{overflowWrap: "anywhere"}}
            >
                {token ? token : "No access token"}
            </div>
        </div>
    )
        ;
};

export default ChatBot;
