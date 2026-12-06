import { Box, Circle, Flex, HStack, Spinner, Stack, Text } from '@chakra-ui/react';
import { useEffect, useRef } from 'react';
import { LuFile } from 'react-icons/lu';
import { SmallGPTIcon } from '@/icons/sidebar-icons';
import { useChatContext } from '@/context/ChatContext';
import type { ChatMessage } from '@/types';

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <Flex
      className={`chat-message chat-message--${message.role}`}
      data-role={message.role}
      data-message-id={message.id}
      justify={isUser ? 'flex-end' : 'flex-start'}
      gap='3'
      w='full'
    >
      {/* Assistant messages get the small round logo on the left */}
      {!isUser && (
        <Circle
          className='chat-message-avatar'
          size='7'
          bg='bg'
          borderWidth='1px'
          flexShrink='0'
        >
          <SmallGPTIcon fontSize='md' />
        </Circle>
      )}

      <Box
        className='chat-message-content'
        maxW={isUser ? '70%' : '100%'}
        px={isUser ? '4' : '0'}
        py={isUser ? '2' : '0.5'}
        bg={isUser ? 'bg.muted' : 'transparent'}
        borderRadius='3xl'
        whiteSpace='pre-wrap'
        wordBreak='break-word'
      >
        {message.attachments && message.attachments.length > 0 && (
          <Stack className='chat-message-attachments' gap='1' mb={message.content ? '1' : '0'}>
            {message.attachments.map((name, i) => (
              <HStack key={`${name}-${i}`} className='chat-message-attachment' gap='1'>
                <LuFile />
                <Text fontSize='sm' truncate>
                  {name}
                </Text>
              </HStack>
            ))}
          </Stack>
        )}
        {message.content}
      </Box>
    </Flex>
  );
}

/** Scrollable list of all messages in the current chat. */
export function ChatMessages() {
  const { messages, isLoading } = useChatContext();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Always scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <Box
      id='chat-messages'
      className='chat-messages'
      flex='1'
      minH='0'
      overflowY='auto'
      px='4'
    >
      <Stack className='chat-messages-list' maxW='768px' mx='auto' gap='6' py='4'>
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {/* "Assistant is thinking" row, visible while waiting for the backend */}
        {isLoading && (
          <HStack className='chat-typing-indicator' gap='3'>
            <Circle size='7' bg='bg' borderWidth='1px' flexShrink='0'>
              <SmallGPTIcon fontSize='md' />
            </Circle>
            <Spinner size='sm' color='fg.muted' />
            <Text fontSize='sm' color='fg.muted'>
              Thinking...
            </Text>
          </HStack>
        )}

        <div ref={bottomRef} className='chat-messages-end' />
      </Stack>
    </Box>
  );
}
