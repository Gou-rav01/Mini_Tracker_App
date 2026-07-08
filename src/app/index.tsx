import { Redirect } from 'expo-router';

import { useAuth } from '@/hooks/useAuth';

export default function IndexScreen() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (session) {
    return <Redirect href="/(app)" />;
  }

  return <Redirect href="/login" />;
}
