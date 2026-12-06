import { Center, Heading, HStack, Span, Stack, VStack } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import {
  BirthdayIcon,
  ChartIcon,
  CodeIcon,
  IllustrationIcon,
} from '@/icons/other-icons';
import { useChatContext } from '@/context/ChatContext';
import { ChatInput } from './ChatInput';
import { ChatMessages } from './ChatMessages';

interface SuggestionButtonProps {
  icon?: React.ReactElement;
  description: string;
}

/** One of the rounded pill buttons under the input ("Code", "Analyze data" ...). */
function SuggestionButton(props: SuggestionButtonProps) {
  const { icon, description } = props;
  return (
    <Button className='chat-suggestion-btn' variant='outline' borderRadius='full'>
      {icon}
      <Span color='fg.subtle'>{description}</Span>
    </Button>
  );
}

/**
 * Centre of the page.
 *  - No messages yet  -> welcome screen (title + input + suggestion pills)
 *  - Has messages     -> message list on top, input pinned at the bottom
 */
export function ChatArea() {
  const { messages, isLoading } = useChatContext();
  const hasConversation = messages.length > 0 || isLoading;

  if (hasConversation) {
    return (
      <Stack
        as='main'
        id='chat-area'
        className='chat-area chat-area--conversation'
        flex='1'
        minH='0'
        gap='2'
      >
        <ChatMessages />
        <ChatInput />
      </Stack>
    );
  }

  return (
    <Center
      as='main'
      id='chat-area'
      className='chat-area chat-area--welcome'
      flex='1'
    >
      <VStack className='chat-welcome' gap='6' w='full'>
        <Heading className='chat-welcome-title' size='3xl'>
          What can I help with?
        </Heading>

        <ChatInput />

        <HStack className='chat-suggestions' gap='2' flexWrap='wrap' justify='center'>
          <SuggestionButton
            icon={<IllustrationIcon color='green.500' fontSize='lg' />}
            description='Create image'
          />
          <SuggestionButton
            icon={<CodeIcon color='blue.500' fontSize='lg' />}
            description='Code'
          />
          <SuggestionButton
            icon={<ChartIcon color='cyan.400' fontSize='lg' />}
            description='Analyze data'
          />
          <SuggestionButton
            icon={<BirthdayIcon color='cyan.400' fontSize='lg' />}
            description='Surprise'
          />
          <SuggestionButton description='More' />
        </HStack>
      </VStack>
    </Center>
  );
}
