'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MultichatRedirect() {
  const router = useRouter();
  
  useEffect(() => {
    // 重定向到正确的多模型对话页面路径
    router.replace('/chat/multichat');
  }, [router]);
}