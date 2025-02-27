import React, { useEffect, createContext, ReactNode, FC } from "react";
import { useLocalStorage } from "usehooks-ts";
import i18n from "../locale";

// Define the shape of the context object
interface LangContextType {
  lang: string;
  toggleLanguage: (newLang: string) => void;
}

// Create the context with a default value
const LangContext = createContext<LangContextType>({
  lang: "en",
  toggleLanguage: () => {},
});

// Define props for the provider
interface LangContextProviderProps {
  children: ReactNode;
}

// Language Context Provider Component
export const LangContextProvider: FC<LangContextProviderProps> = ({ children }) => {
  const [lang, setLang] = useLocalStorage<string>("language", "en");

  useEffect(() => {
    i18n.changeLanguage(lang);
  }, [lang]);

  const toggleLanguage = (newLang: string): void => {
    setLang(newLang);
  };

  const langValue = {
    lang,
    toggleLanguage,
  };

  return (
    <LangContext.Provider value={langValue}>
      {children}
    </LangContext.Provider>
  );
};

export default LangContext;
