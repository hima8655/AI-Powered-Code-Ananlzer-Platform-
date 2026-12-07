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

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DRAWER_WIDTH = 280;

const menuItems = [
    { key: 'Dashboard', label: 'Home', icon: '🏠', screen: 'Dashboard' },
    { key: 'ProblemSolving', label: 'Problems', icon: '💡', screen: 'ProblemSolving' },
    { key: 'Tools', label: 'Analyzer', icon: '🔍', screen: 'Tools' },
    { key: 'Upload', label: 'Projects', icon: '📁', screen: 'Upload' },
    { key: 'Leaderboard', label: 'Ranks', icon: '🏆', screen: 'Leaderboard' },
    { key: 'Profile', label: 'Profile', icon: '👤', screen: 'Profile' },
];

const SidebarDrawer = () => {
    const { isOpen, closeDrawer, navigateTo, activeScreen, translateX } = useDrawer();

    if (!isOpen) return null;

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
                            <Text style={styles.brandName}>CodeGenius</Text>
                        </View>
                        <TouchableOpacity onPress={() => closeDrawer()} style={styles.closeBtn}>
                            <Text style={styles.closeBtnText}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.divider} />

                    {/* Menu Items */}
                    <View style={styles.menuList}>
                        {menuItems.map((item) => {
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
    safeArea: {
        flex: 1,
    },
    drawerHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 18,
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    brandIcon: {
        fontSize: 22,
        color: '#6366f1',
        fontWeight: 'bold',
        marginRight: 10,
    },
    brandName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#f8fafc',
        letterSpacing: 0.3,
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: '#1e293b',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#334155',
    },
    closeBtnText: {
        color: '#94a3b8',
        fontSize: 14,
        fontWeight: '600',
    },
    divider: {
        height: 1,
        backgroundColor: '#1e293b',
        marginHorizontal: 16,
        marginBottom: 8,
    },
    menuList: {
        flex: 1,
        paddingTop: 8,
        paddingHorizontal: 12,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 12,
        marginBottom: 4,
        position: 'relative',
        overflow: 'hidden',
    },
    menuItemActive: {
        backgroundColor: 'rgba(99, 102, 241, 0.15)',
    },
    menuIconBox: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: '#1e293b',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
        borderWidth: 1,
        borderColor: '#334155',
    },
    menuIconBoxActive: {
        backgroundColor: 'rgba(99, 102, 241, 0.25)',
        borderColor: 'rgba(99, 102, 241, 0.5)',
    },
    menuIcon: {
        fontSize: 18,
    },
    menuLabel: {
        fontSize: 15,
        fontWeight: '500',
        color: '#94a3b8',
        flex: 1,
    },
    menuLabelActive: {
        color: '#818cf8',
        fontWeight: '600',
    },
    activeBar: {
        position: 'absolute',
        right: 0,
        top: '20%',
        height: '60%',
        width: 3,
        backgroundColor: '#6366f1',
        borderTopLeftRadius: 3,
        borderBottomLeftRadius: 3,
    },
    drawerFooter: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#1e293b',
    },
    footerText: {
        fontSize: 13,
        color: '#475569',
        fontWeight: '500',
    },
    footerSub: {
        fontSize: 11,
        color: '#334155',
        marginTop: 2,
    },
});

export default SidebarDrawer;
