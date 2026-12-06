import { Flex, IconButton } from '@chakra-ui/react';
import { Avatar } from '@/components/ui/avatar';
import { Tooltip } from '@/components/ui/tooltip';
import { NewChatIcon, SidebarIcon } from '@/icons/sidebar-icons';
import { useChatContext } from '@/context/ChatContext';
import { useSidebarContext } from '@/context/SidebarContext';
import { ModelMenu } from './ModelMenu';

export function TopBar() {
  const { sideBarVisible, toggleSidebar } = useSidebarContext();
  const { startNewChat } = useChatContext();

  return (
    <Flex
      as='header'
      id='topbar'
      className='topbar'
      justify='space-between'
      align='center'
      p='2'
    >
      {/* Sidebar is closed: show open + new-chat buttons next to the model menu */}
      {!sideBarVisible && (
        <Flex className='topbar-left'>
          <Tooltip
            content='Open sidebar'
            positioning={{ placement: 'right' }}
            showArrow
          >
            <IconButton
              className='topbar-sidebar-toggle-btn'
              aria-label='Open sidebar'
              variant='ghost'
              onClick={toggleSidebar}
            >
              <SidebarIcon fontSize='2xl' color='fg.muted' />
            </IconButton>
          </Tooltip>

          <Tooltip content='New chat' showArrow>
            <IconButton
              className='topbar-new-chat-btn'
              aria-label='New chat'
              variant='ghost'
              onClick={startNewChat}
            >
              <NewChatIcon fontSize='2xl' color='fg.muted' />
            </IconButton>
          </Tooltip>
          <ModelMenu />
        </Flex>
      )}

      {/* Sidebar is open: only the model menu is shown */}
      {sideBarVisible && <ModelMenu />}

      <Avatar
        className='user-avatar'
        name='User'
        size='sm'
        colorPalette='teal'
        variant='solid'
        mr='3'
      />
    </Flex>
  );
}
