// 인증·잠금 게이트와 탭/스택 네비게이션을 구성하는 루트 네비게이터
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AppText } from '@/core/components';
import { colors, fonts } from '@/core/theme/tokens';
import { useAuthStore } from '@/core/state/authStore';
import { AuthScreen } from '@/features/auth/AuthScreen';
import { LockScreen } from '@/features/auth/LockScreen';
import { HomeScreen } from '@/features/expenses/HomeScreen';
import { AddEditExpenseScreen } from '@/features/expenses/AddEditExpenseScreen';
import { InsightsScreen } from '@/features/insights/InsightsScreen';
import { SettingsScreen } from '@/features/settings/SettingsScreen';
import { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();

const TAB_GLYPHS: Record<keyof TabParamList, string> = {
  Home: '🏠',
  Insights: '📊',
  Settings: '⚙️',
};

function AppTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.navyPrimary,
        tabBarInactiveTintColor: colors.ink40,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.hairline,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.bodyMedium,
          fontSize: 11,
        },
        // Glyph placeholders until the designed icon set lands.
        tabBarIcon: ({ focused }) => (
          <AppText style={{ fontSize: 18, opacity: focused ? 1 : 0.45 }}>
            {TAB_GLYPHS[route.name]}
          </AppText>
        ),
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Insights" component={InsightsScreen} />
      <Tabs.Screen name="Settings" component={SettingsScreen} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const userId = useAuthStore((s) => s.userId);
  const locked = useAuthStore((s) => s.locked);

  return (
    <NavigationContainer>
      {!userId ? (
        <AuthScreen />
      ) : locked ? (
        <LockScreen />
      ) : (
        <Stack.Navigator>
          <Stack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="AddExpense"
            component={AddEditExpenseScreen}
            options={({ route }) => ({
              presentation: 'modal',
              title: route.params?.id ? 'Edit expense' : 'Add expense',
              headerTitleStyle: { fontFamily: fonts.display, color: colors.ink },
              headerStyle: { backgroundColor: colors.bgLight },
              headerShadowVisible: false,
            })}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
