import { Box, Center, HStack, IconButton, Input, Stack, Text } from '@chakra-ui/react';
import { useRef, useState } from 'react';
import { InputGroup } from '@/components/ui/input-group';
import { EnterIcon, UploadIcon } from '@/icons/other-icons';
import { useChatContext } from '@/context/ChatContext';
import { LuFile, LuX } from 'react-icons/lu';

/** The rounded message box with the attach (paperclip) button and the send button. */
export function ChatInput() {
  const { sendMessage, isLoading } = useChatContext();
  const [inputValue, setInputValue] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canSend = (inputValue.trim() !== '' || files.length > 0) && !isLoading;

  const handleFilesPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    setFiles((prev) => [...prev, ...picked]);
    e.target.value = ''; // lets the user pick the same file again later
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Enter key or send button
    if (!canSend) return;
    const text = inputValue;
    const attached = files;
    setInputValue('');
    setFiles([]);
    void sendMessage(text, attached);
  };

  return (
    <Center
      as='form'
      id='chat-input-form'
      className='chat-input-form'
      w='full'
      px='4'
      onSubmit={handleSubmit}
    >
      <Stack w='full' maxW='768px' gap='2'>
        {/* Files chosen with the paperclip, shown above the box until sent */}
        {files.length > 0 && (
          <HStack className='chat-attachments' gap='2' flexWrap='wrap'>
            {files.map((file, index) => (
              <HStack
                key={`${file.name}-${index}`}
                className='chat-attachment-chip'
                bg='bg.muted'
                borderRadius='lg'
                px='2'
                py='1'
                gap='1'
                maxW='240px'
              >
                <LuFile />
                <Text fontSize='sm' truncate>
                  {file.name}
                </Text>
                <IconButton
                  className='chat-attachment-remove-btn'
                  aria-label={`Remove ${file.name}`}
                  size='2xs'
                  variant='ghost'
                  onClick={() => removeFile(index)}
                >
                  <LuX />
                </IconButton>
              </HStack>
            ))}
          </HStack>
        )}

        <InputGroup
          className='chat-input-group'
          w='full'
          startElementProps={{ pointerEvents: 'auto' }}
          startElement={
            <Box className='chat-attach'>
              {/* Hidden real file input; the paperclip button opens it */}
              <input
                ref={fileInputRef}
                id='chat-file-input'
                className='chat-file-input'
                type='file'
                multiple
                hidden
                onChange={handleFilesPicked}
              />
              <IconButton
                type='button'
                className='chat-attach-btn'
                aria-label='Attach files'
                variant='ghost'
                size='sm'
                borderRadius='full'
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadIcon boxSize='1em' fontSize='2xl' color='fg' />
              </IconButton>
            </Box>
          }
          endElement={
            <IconButton
              type='submit'
              id='chat-send-btn'
              className='chat-send-btn'
              aria-label='Send message'
              fontSize='2xl'
              size='sm'
              borderRadius='full'
              disabled={!canSend}
            >
              <EnterIcon fontSize='2xl' />
            </IconButton>
          }
        >
          <Input
            id='chat-input'
            className='chat-input'
            placeholder='Message ChatGPT'
            variant='subtle'
            size='lg'
            borderRadius='3xl'
            autoComplete='off'
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </InputGroup>
      </Stack>
    </Center>
  );
}
