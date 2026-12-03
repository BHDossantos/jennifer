import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Settings, View } from 'react-native';
import { Redirect, type Href } from 'expo-router';
import { hasToken } from '@/lib/api';
import { STORE_SCREENSHOTS } from '@/lib/storeScreenshots';
import { C } from '@/components/ui';

/**
 * Store screenshot builds only (lib/storeScreenshots.ts): the iOS screenshot script launches the app
 * with `-storeScreen /today` (a launch argument, read through NSUserDefaults) to open a given screen,
 * because opening a jennifer:// link from the simulator can stop at a system confirmation prompt.
 */
function storeScreenshotStart(): Href | undefined {
  if (!STORE_SCREENSHOTS || Platform.OS !== 'ios') return undefined;
  const v = Settings.get('storeScreen');
  return typeof v === 'string' && /^\/[a-z0-9/]*$/.test(v) ? (v as Href) : undefined;
}

/** Signed in → Jennifer; first launch → connect with a code. */
export default function Index() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    hasToken().then(setSignedIn).catch(() => setSignedIn(false));
  }, []);
  if (signedIn === null)
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={C.text} />
      </View>
    );
  return <Redirect href={storeScreenshotStart() ?? (signedIn ? '/(tabs)' : '/connect')} />;
}
