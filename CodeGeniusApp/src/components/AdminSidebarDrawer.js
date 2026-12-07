import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Animated,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDrawer } from '../context/DrawerContext';
import { useAuth } from '../context/AuthContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DRAWER_WIDTH = 280;

const adminMenuItems = [
    { key: 'AdminDashboard', label: 'Admin Dashboard', icon: '📊', screen: 'AdminDashboard' },
    { key: 'AdminReports',   label: 'Reports',          icon: '📋', screen: 'AdminReports' },
    { key: 'Leaderboard',   label: 'Leaderboard',      icon: '🏆', screen: 'Leaderboard' },
    { key: 'Upload',        label: 'Projects',         icon: '📁', screen: 'Upload' },
    { key: 'Profile',       label: 'Profile',          icon: '👤', screen: 'Profile' },
];

const AdminSidebarDrawer = () => {
    const { isOpen, closeDrawer, navigateTo, activeScreen, translateX } = useDrawer();
    const { user, logout } = useAuth();

    if (!isOpen) return null;

    const handleLogout = () => {
        closeDrawer();
        logout();
    };

    return (
        <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
            {/* Dark overlay */}
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={() => closeDrawer()}
            />

            {/* Drawer Panel */}
            <Animated.View style={[styles.drawer, { transform: [{ translateX }] }]}>
                <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>

                    {/* Drawer Header */}
                    <View style={styles.drawerHeader}>
                        <View style={styles.brandRow}>
                            <Text style={styles.brandIcon}>{'</>'}</Text>
                            <View>
                                <Text style={styles.brandName}>CodeGenius</Text>
                                <View style={styles.adminChip}>
                                    <Text style={styles.adminChipText}>⚡ Admin Panel</Text>
                                </View>
                            </View>
                        </View>
                        <TouchableOpacity onPress={() => closeDrawer()} style={styles.closeBtn}>
                            <Text style={styles.closeBtnText}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Admin user info */}
                    <View style={styles.adminInfo}>
                        <View style={styles.adminAvatar}>
                            <Text style={styles.adminAvatarText}>👤</Text>
                        </View>
                        <View>
                            <Text style={styles.adminName}>{user?.fullName || 'Admin'}</Text>
                            <Text style={styles.adminRole}>Administrator</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Menu Items */}
                    <View style={styles.menuList}>
                        {adminMenuItems.map((item) => {
                            const isActive = activeScreen === item.key;
                            return (
                                <TouchableOpacity
                                    key={item.key}
                                    style={[styles.menuItem, isActive && styles.menuItemActive]}
                                    onPress={() => navigateTo(item.screen)}
                                    activeOpacity={0.7}
                                >
                                    <View style={[styles.menuIconBox, isActive && styles.menuIconBoxActive]}>
                                        <Text style={styles.menuIcon}>{item.icon}</Text>
                                    </View>
                                    <Text style={[styles.menuLabel, isActive && styles.menuLabelActive]}>
                                        {item.label}
                                    </Text>
                                    {isActive && <View style={styles.activeBar} />}
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {/* Logout */}
                    <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                        <Text style={styles.logoutIcon}>🚪</Text>
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>

                    {/* Footer */}
                    <View style={styles.drawerFooter}>
                        <Text style={styles.footerText}>CodeGenius v1.0</Text>
                        <Text style={styles.footerSub}>AI-Powered Coding Platform</Text>
                    </View>

                </SafeAreaView>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.55)',
    },
    drawer: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: DRAWER_WIDTH,
        height: SCREEN_HEIGHT,
        backgroundColor: '#0f172a',
        borderRightWidth: 1,
        borderRightColor: '#334155',
        shadowColor: '#000',
        shadowOffset: { width: 6, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 20,
    },
    safeArea: { flex: 1 },

    drawerHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 18,
    },
    brandRow: { flexDirection: 'row', alignItems: 'center' },
    brandIcon: { fontSize: 22, color: '#6366f1', fontWeight: 'bold', marginRight: 10 },
    brandName: { fontSize: 18, fontWeight: '700', color: '#f8fafc', letterSpacing: 0.3 },
    adminChip: {
        marginTop: 2,
        backgroundColor: 'rgba(99,102,241,0.2)',
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderWidth: 1,
        borderColor: 'rgba(99,102,241,0.4)',
    },
    adminChipText: { color: '#818cf8', fontSize: 10, fontWeight: '600' },

    closeBtn: {
        width: 32, height: 32, borderRadius: 8,
        backgroundColor: '#1e293b',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: '#334155',
    },
    closeBtnText: { color: '#94a3b8', fontSize: 14, fontWeight: '600' },

    adminInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 16,
        gap: 12,
    },
    adminAvatar: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: '#6366f1',
        alignItems: 'center', justifyContent: 'center',
    },
    adminAvatarText: { fontSize: 20 },
    adminName: { fontSize: 14, fontWeight: '600', color: '#f8fafc' },
    adminRole: { fontSize: 11, color: '#6366f1', fontWeight: '500' },

    divider: { height: 1, backgroundColor: '#1e293b', marginHorizontal: 16, marginBottom: 8 },

    menuList: { flex: 1, paddingTop: 8, paddingHorizontal: 12 },
    menuItem: {
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: 12, paddingHorizontal: 12,
        borderRadius: 12, marginBottom: 4,
        position: 'relative', overflow: 'hidden',
    },
    menuItemActive: { backgroundColor: 'rgba(99, 102, 241, 0.15)' },
    menuIconBox: {
        width: 38, height: 38, borderRadius: 10,
        backgroundColor: '#1e293b',
        alignItems: 'center', justifyContent: 'center',
        marginRight: 14, borderWidth: 1, borderColor: '#334155',
    },
    menuIconBoxActive: {
        backgroundColor: 'rgba(99, 102, 241, 0.25)',
        borderColor: 'rgba(99, 102, 241, 0.5)',
    },
    menuIcon: { fontSize: 18 },
    menuLabel: { fontSize: 15, fontWeight: '500', color: '#94a3b8', flex: 1 },
    menuLabelActive: { color: '#818cf8', fontWeight: '600' },
    activeBar: {
        position: 'absolute', right: 0, top: '20%',
        height: '60%', width: 3, backgroundColor: '#6366f1',
        borderTopLeftRadius: 3, borderBottomLeftRadius: 3,
    },

    logoutBtn: {
        flexDirection: 'row', alignItems: 'center',
        marginHorizontal: 12, marginBottom: 8,
        paddingVertical: 12, paddingHorizontal: 12,
        borderRadius: 12,
        backgroundColor: 'rgba(239,68,68,0.1)',
        borderWidth: 1, borderColor: 'rgba(239,68,68,0.25)',
    },
    logoutIcon: { fontSize: 18, marginRight: 14 },
    logoutText: { fontSize: 15, fontWeight: '500', color: '#ef4444' },

    drawerFooter: { padding: 20, borderTopWidth: 1, borderTopColor: '#1e293b' },
    footerText: { fontSize: 13, color: '#475569', fontWeight: '500' },
    footerSub: { fontSize: 11, color: '#334155', marginTop: 2 },
});

export default AdminSidebarDrawer;
