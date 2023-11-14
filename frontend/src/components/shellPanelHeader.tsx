import * as React from "react";
import {MenuComponentProps} from "@energus/ennerio-shell";
import {Trans, useTranslation} from "react-i18next";

export const ShellPanelHeader: React.FC<MenuComponentProps> = (props) => {
    useTranslation('assistant');
    return <Trans ns={'assistant'} i18nKey={'shellPanelHeader'} defaults={"EnNerio"} />
}
