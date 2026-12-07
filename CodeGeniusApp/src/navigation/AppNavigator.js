import React, { useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, StyleSheet } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { DrawerProvider } from '../context/DrawerContext';
import SidebarDrawer from '../components/SidebarDrawer';
import AdminSidebarDrawer from '../components/AdminSidebarDrawer';

// Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProblemSolvingScreen from '../screens/ProblemSolvingScreen';
import ProblemDetailScreen from '../screens/ProblemDetailScreen';
import CodeAnalyzerScreen from '../screens/CodeAnalyzerScreen';
import CodeConverterScreen from '../screens/CodeConverterScreen';
import UploadProjectScreen from '../screens/UploadProjectScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import AdminReportsScreen from '../screens/AdminReportsScreen';

const Stack = createNativeStackNavigator();

// Auth Stack - Login/Register screens
const AuthStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0f172a' },
        }}
    >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
);

// Main Stack - All user screens (with custom sidebar drawer)
const MainStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0f172a' },
            animation: 'slide_from_right',
        }}
    >
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="ProblemSolving" component={ProblemSolvingScreen} />
        <Stack.Screen name="ProblemDetail" component={ProblemDetailScreen} />
        <Stack.Screen name="Tools" component={CodeAnalyzerScreen} />
        <Stack.Screen name="CodeConverter" component={CodeConverterScreen} />
        <Stack.Screen name="Upload" component={UploadProjectScreen} />
        <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
);

// Admin Stack - Admin-only screens
const AdminStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0f172a' },
        }}
    >
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
        <Stack.Screen name="AdminReports" component={AdminReportsScreen} />
        <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
        <Stack.Screen name="Upload" component={UploadProjectScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
);

// Main Navigator
const AppNavigator = () => {
    const { isLoggedIn, loading, user } = useAuth();
    const { isLoading: themeLoading } = useTheme();
    const navigationRef = useRef(null);

    if (loading || themeLoading) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.logo}>{'</>'}</Text>
                <Text style={styles.loadingText}>CodeGenius</Text>
            </View>
        );
    }

    const isAdmin = user?.role?.toLowerCase() === 'admin';

    return (
        <NavigationContainer ref={navigationRef}>
            {isLoggedIn ? (
                <DrawerProvider navigationRef={navigationRef}>
                    {isAdmin ? <AdminStack /> : <MainStack />}
                    {isAdmin ? <AdminSidebarDrawer /> : <SidebarDrawer />}
                </DrawerProvider>
            ) : (
                <AuthStack />
            )}
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0f172a',
    },
    logo: {
        fontSize: 48,
        color: '#6366f1',
        fontWeight: 'bold',
        marginBottom: 16,
    },
    loadingText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#f8fafc',
    },
});

export default AppNavigator;
