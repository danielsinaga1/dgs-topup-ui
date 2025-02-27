import React, { useState, createContext, ReactNode, FC } from "react";

// Define the shape of the context object
interface SidebarContextType {
  isOpen: boolean;
  toggleSidebar: () => void;
}

// Create the context with a default value
const SidebarContext = createContext<SidebarContextType>({
  isOpen: true,
  toggleSidebar: () => {},
});

// Define props for the provider
interface SidebarContextProviderProps {
  children: ReactNode;
}

// Sidebar Context Provider Component
export const SidebarContextProvider: FC<SidebarContextProviderProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);

  // Toggle the sidebar open/closed state
  const toggleSidebar = (): void => {
    setIsOpen((prev) => !prev);
  };

  const contextValue: SidebarContextType = {
    isOpen,
    toggleSidebar,
  };

  return (
    <SidebarContext.Provider value={contextValue}>
      {children}
    </SidebarContext.Provider>
  );
};

export default SidebarContext;
