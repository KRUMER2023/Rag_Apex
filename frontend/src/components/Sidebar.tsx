import {
  AbsoluteCenter,
  Box,
  Circle,
  Flex,
  HStack,
  IconButton,
  Link,
  Stack,
  Text,
} from '@chakra-ui/react';
import { Tooltip } from '@/components/ui/tooltip';
import {
  ExploreGPTIcon,
  NewChatIcon,
  SidebarIcon,
  SmallGPTIcon,
  UpgradeIcon,
} from '@/icons/sidebar-icons';
import { useChatContext } from '@/context/ChatContext';
import { useSidebarContext } from '@/context/SidebarContext';

export function Sidebar() {
  const { sideBarVisible, toggleSidebar } = useSidebarContext();
  const { startNewChat } = useChatContext();

  return (
    <Box
      as='aside'
      id='sidebar'
      className='app-sidebar'
      bg='bg.muted'
      w={!sideBarVisible ? '0' : '260px'}
      overflow='hidden'
      transition=' width 0.3s'
    >
      <Stack className='sidebar-inner' h='full' px='3' py='2'>
        {/* Row 1: close-sidebar button + new-chat button */}
        <Flex className='sidebar-header' justify='space-between'>
          <Tooltip
            content='Close sidebar'
            positioning={{ placement: 'right' }}
            showArrow
          >
            <IconButton
              className='sidebar-toggle-btn'
              aria-label='Close sidebar'
              variant='ghost'
              onClick={toggleSidebar}
            >
              <SidebarIcon fontSize='2xl' color='fg.muted' />
            </IconButton>
          </Tooltip>

          <Tooltip content='New chat' showArrow>
            <IconButton
              className='sidebar-new-chat-btn'
              aria-label='New chat'
              variant='ghost'
              onClick={startNewChat}
            >
              <NewChatIcon fontSize='2xl' color='fg.muted' />
            </IconButton>
          </Tooltip>
        </Flex>

        {/* Row 2: navigation list (grows to fill the space) */}
        <Stack as='nav' className='sidebar-nav' px='2' gap='0' flex='1'>
          <HStack
            className='sidebar-item sidebar-item-chatgpt group'
            position='relative'
            _hover={{
              layerStyle: 'fill.muted',
              textDecor: 'none',
            }}
            px='1'
            h='10'
            borderRadius='lg'
            w='100%'
            whiteSpace='nowrap'
          >
            <Link
              className='sidebar-item-link'
              href='#'
              variant='plain'
              _hover={{ textDecor: 'none' }}
              onClick={startNewChat}
            >
              <Circle size='6' bg='bg' borderWidth='1px'>
                <SmallGPTIcon fontSize='md' />
              </Circle>
              <Text className='sidebar-item-label' fontSize='sm' fontWeight='md'>
                ChatGPT
              </Text>
            </Link>
            <AbsoluteCenter
              axis='vertical'
              right='2'
              display='none'
              _groupHover={{ display: 'initial' }}
            >
              <Tooltip
                content='New chat'
                positioning={{ placement: 'right' }}
                showArrow
              >
                <NewChatIcon
                  className='sidebar-item-new-chat-icon'
                  boxSize='1em'
                  fontSize='md'
                  color='fg.subtle'
                  _hover={{ color: 'fg.muted' }}
                  onClick={startNewChat}
                />
              </Tooltip>
            </AbsoluteCenter>
          </HStack>

          <HStack
            className='sidebar-item sidebar-item-explore'
            _hover={{
              layerStyle: 'fill.muted',
              textDecor: 'none',
            }}
            px='1'
            h='10'
            borderRadius='lg'
            w='100%'
            whiteSpace='nowrap'
          >
            <Link
              className='sidebar-item-link'
              href='#'
              variant='plain'
              _hover={{ textDecor: 'none' }}
            >
              <ExploreGPTIcon boxSize='1em' fontSize='md' />
              <Text className='sidebar-item-label' fontSize='sm' fontWeight='md'>
                Explore GPTs
              </Text>
            </Link>
          </HStack>
        </Stack>

        {/* Row 3: upgrade card pinned to the bottom */}
        <Link
          className='sidebar-upgrade'
          href='#'
          _hover={{ textDecor: 'none', layerStyle: 'fill.muted' }}
          borderRadius='lg'
          px='1'
          py='2'
        >
          <HStack whiteSpace='nowrap'>
            <Circle size='8' fontSize='lg' borderWidth='1px'>
              <UpgradeIcon />
            </Circle>
            <Stack gap='0' fontWeight='medium'>
              <Text className='sidebar-upgrade-title' fontSize='sm'>
                Upgrade plan
              </Text>
              <Text
                className='sidebar-upgrade-subtitle'
                fontSize='xs'
                color='fg.subtle'
              >
                More access to the best models
              </Text>
            </Stack>
          </HStack>
        </Link>
      </Stack>
    </Box>
  );
}
