import type { PiletApi } from '@energus/ennerio-shell';
import {setI18n} from "react-i18next";
import en from './locales/en/assistant.json';
import lt from './locales/lt/assistant.json';
import ChatBot from "@/features/copilot/chatBot";
import {HeaderItemAssistant, ShellPanelHeader, ShellPanelItems} from "@/components";


export const appName="assistant"
export function setup(app: PiletApi) {
  app.meta.custom ??= {};
  app.meta.custom.sidebarGroup=appName

  app.addTranslationBundle('en', appName, en);
  app.addTranslationBundle('lt', appName, lt);
  setI18n(app.getI18n());
  app.getI18n().setDefaultNamespace(appName);

  app.registerHeaderItem(appName,HeaderItemAssistant)
  app.shellPanelRegister( ChatBot,ShellPanelHeader,ShellPanelItems);

}
