import * as React from "react";
import { Sparkles } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import {MenuComponentProps, PanelMode, PanelOptions} from "@energus/ennerio-shell";
import {Button} from "@energus/ennerio-ui";

export const HeaderItemAssistant: React.FC<MenuComponentProps> = (props) => {
    useTranslation('assistant');
    const handleClick = () => {
        props.piral.shellPanelSetMode({
            mode: "sidebar"
        })
    };
    return (
        <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleClick}
        >
            <Sparkles className="h-4 w-4 text-primary" />
            <Trans
                ns="assistant"
                i18nKey="headerItemAssistant"
                defaults="Ask EnNerio"
            />
        </Button>
    );
}
