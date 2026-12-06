import { Box, Center } from '@chakra-ui/react';

export function Footer() {
  return (
    <Box as='footer' id='app-footer' className='app-footer' pb='2' pt='2'>
      <Center className='footer-disclaimer' fontSize='xs' color='fg.muted'>
        ChatGPT can make mistakes. Check important info.
      </Center>
    </Box>
  );
}
