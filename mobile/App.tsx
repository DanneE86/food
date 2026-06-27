import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppShell } from "./src/components/AppShell";
import { ErrorBoundary } from "./src/components/ErrorBoundary";
import { UserProvider } from "./src/context/UserContext";
import type { RootTabParamList } from "./src/navigation/types";
import { AddScreen } from "./src/screens/AddScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { PhotoScreen } from "./src/screens/PhotoScreen";
import { ScanScreen } from "./src/screens/ScanScreen";
import { colors } from "./src/theme";

const Tab = createBottomTabNavigator<RootTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <UserProvider>
          <AppShell>
            <NavigationContainer theme={navTheme}>
              <StatusBar style="dark" />
              <Tab.Navigator
                screenOptions={{
                  headerStyle: { backgroundColor: colors.bg },
                  headerTintColor: colors.text,
                  headerTitleStyle: { fontWeight: "700" },
                  tabBarActiveTintColor: colors.primary,
                  tabBarInactiveTintColor: colors.muted,
                  tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
                  sceneStyle: { backgroundColor: colors.bg },
                  lazy: true,
                }}
              >
                <Tab.Screen
                  name="Home"
                  component={HomeScreen}
                  options={{ title: "Hem", tabBarLabel: "Hem" }}
                />
                <Tab.Screen
                  name="Scan"
                  component={ScanScreen}
                  options={{ title: "Skanna", tabBarLabel: "Skanna" }}
                />
                <Tab.Screen
                  name="Add"
                  component={AddScreen}
                  options={{ title: "Lägg till", tabBarLabel: "Lägg till" }}
                />
                <Tab.Screen
                  name="Photo"
                  component={PhotoScreen}
                  options={{ title: "Foto", tabBarLabel: "Foto" }}
                />
              </Tab.Navigator>
            </NavigationContainer>
          </AppShell>
        </UserProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
