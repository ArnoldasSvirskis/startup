import * as React from "react";
import {BaseComponentProps} from "@energus/ennerio-shell";
import {CopilotKit} from "@copilotkit/react-core";
import {CopilotChat } from "@copilotkit/react-ui";
import {AGENT_NAME, AGUI_RUNTIME_URL, CHAT_LABELS} from "@/features/config";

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
        <CopilotKit
            runtimeUrl={AGUI_RUNTIME_URL}
            agent={AGENT_NAME}
            headers={{
                Authorization: `Bearer ${token}`,
            }}
        >
            <CopilotChat labels={CHAT_LABELS} />

        </CopilotKit>
    );
};

export default ChatBot;
