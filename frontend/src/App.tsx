import { Box, Flex, Stack } from '@chakra-ui/react';
import { ChatArea } from './components/ChatArea';
import { Footer } from './components/Footer';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ChatProvider } from './context/ChatContext';
import { SidebarProvider } from './context/SidebarContext';

/**
 * Page layout:
 *
 *  +-----------+--------------------------------+
 *  |           |  TopBar                        |
 *  |  Sidebar  |  ChatArea (welcome / messages) |
 *  |           |  Footer                        |
 *  +-----------+--------------------------------+
 */
function App() {
  return (
    <SidebarProvider>
      <ChatProvider>
        <Flex id='app-layout' className='app-layout' h='100dvh' overflow='hidden'>
          <Sidebar />

          <Box id='app-main' className='app-main' flex='1' minW='0'>
            <Stack h='full' gap='0'>
              <TopBar />
              <ChatArea />
              <Footer />
            </Stack>
          </Box>
        </Flex>
      </ChatProvider>
    </SidebarProvider>

    
  );
}

export default App;
