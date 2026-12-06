import { createContext, useContext, useState } from 'react';

interface SidebarContextType {
  sideBarVisible: boolean;
  toggleSidebar: () => void;
}

const SidebarContext = createContext({} as SidebarContextType);

export const SidebarProvider = (props: { children: React.ReactNode }) => {
  const [sideBarVisible, setSideBarVisible] = useState(false);

  const toggleSidebar = () => setSideBarVisible((visible) => !visible);

  return (
    <SidebarContext.Provider value={{ sideBarVisible, toggleSidebar }}>
      {props.children}
    </SidebarContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSidebarContext = () => useContext(SidebarContext);
