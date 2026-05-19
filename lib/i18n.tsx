'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type Locale = 'zh' | 'en';

export const translations = {
  zh: {
    title: '奶茶点单助手',
    description: '想喝点什么？我来帮你推荐和下单~',
    send: '发送',
    stop: '停止',
    placeholder: '想喝点什么？试试说"推荐奶茶"...',
    welcome: '欢迎来到奶茶点单助手！',
    welcomeHint: '试试下面的建议，或者直接告诉我你想喝什么~',
    suggestion1: '推荐几款好喝的奶茶',
    suggestion2: '我想喝杯拿铁',
    suggestion3: '有什么水果茶吗',
  },
  en: {
    title: 'Milk Tea Order Assistant',
    description: 'What would you like to drink? I can recommend and order for you~',
    send: 'Send',
    stop: 'Stop',
    placeholder: 'What would you like to drink?',
    welcome: 'Welcome to the Milk Tea Order Assistant!',
    welcomeHint: 'Try the suggestions below or tell me what you want~',
    suggestion1: 'Recommend some milk tea',
    suggestion2: "I'd like a latte",
    suggestion3: 'Any fruit teas?',
  },
};

interface I18nContextType {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: typeof translations.zh;
}

const I18nContext = createContext<I18nContextType>({
  locale: 'zh',
  setLocale: () => {},
  t: translations.zh,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('zh');
  const t = translations[locale];
  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
