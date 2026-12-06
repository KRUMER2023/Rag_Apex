import { Button } from '@/components/ui/button';
import {
  MenuContent,
  MenuItem,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from '@/components/ui/menu';
import { Switch } from '@/components/ui/switch';
import { Box, Circle, HStack, Stack, Text } from '@chakra-ui/react';
import {
  ChatGPTMenuIcon,
  ChatGPTPlusIcon,
  CheckIcon,
  MenuIcon,
  TemporaryChatIcon,
} from '@/icons/other-icons';

interface MenuItemDetailProps {
  icon: React.ReactElement;
  title: string;
  description?: string;
  element: React.ReactElement;
}

function MenuItemDetail(props: MenuItemDetailProps) {
  const { icon, title, description, element } = props;
  return (
    <HStack className='model-menu-item-detail' w='100%'>
      <Circle className='model-menu-item-icon' size='8' bg='bg.muted'>
        {icon}
      </Circle>
      <Stack className='model-menu-item-text' gap='0' flex='1'>
        <Text className='model-menu-item-title'>{title}</Text>
        <Text
          className='model-menu-item-description'
          fontSize='xs'
          color='fg.muted'
        >
          {description}
        </Text>
      </Stack>
      <Box className='model-menu-item-action'>{element}</Box>
    </HStack>
  );
}

/** The "Chat GPT v" dropdown at the top-left of the page. */
export const ModelMenu = () => {
  return (
    <MenuRoot>
      <MenuTrigger asChild>
        <Button
          className='model-menu-trigger'
          variant='ghost'
          fontSize='lg'
          fontWeight='bold'
          color='fg.muted'
        >
          Chat GPT <MenuIcon />
        </Button>
      </MenuTrigger>
      <MenuContent
        className='model-menu-content'
        minW='320px'
        borderRadius='2xl'
      >
        <MenuItem className='model-menu-item' value='chatgpt-plus' py='2'>
          <MenuItemDetail
            title='ChatGPT Plus'
            icon={<ChatGPTPlusIcon />}
            description='Our smartest model & more'
            element={
              <Button variant='outline' size='xs' borderRadius='full'>
                Upgrade
              </Button>
            }
          />
        </MenuItem>

        <MenuItem className='model-menu-item' value='chatgpt' py='2'>
          <MenuItemDetail
            title='ChatGPT'
            icon={<ChatGPTMenuIcon />}
            description='Great for everyday tasks'
            element={<CheckIcon boxSize='1em' fontSize='lg' />}
          />
        </MenuItem>

        <MenuSeparator />
        <MenuItem className='model-menu-item' value='temporary-chat' py='2'>
          <MenuItemDetail
            title='Temporary chat'
            icon={<TemporaryChatIcon />}
            element={<Switch size='sm' />}
          />
        </MenuItem>
      </MenuContent>
    </MenuRoot>
  );
};
