import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import { AppProvider } from '../context/AppContext';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <AppProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="document/new"
            options={{
              presentation: 'modal',
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="document/[id]"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="client/new"
            options={{ presentation: 'modal', headerShown: false }}
          />
          <Stack.Screen
            name="client/[id]"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="product/new"
            options={{ presentation: 'modal', headerShown: false }}
          />
          <Stack.Screen
            name="product/[id]"
            options={{ headerShown: false }}
          />
        </Stack>
      </AppProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
