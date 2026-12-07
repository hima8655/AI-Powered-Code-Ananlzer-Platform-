import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useDrawer } from '../context/DrawerContext';

const ScreenHeader = ({ title, screenKey, theme, rightContent }) => {
    const { openDrawer, setActiveScreen } = useDrawer();

    const handleHamburger = () => {
        if (screenKey) setActiveScreen(screenKey);
        openDrawer();
    };

    const bg = theme?.background || '#0f172a';
    const textColor = theme?.text || '#f8fafc';

    return (
        <View style={[styles.header, { backgroundColor: bg }]}>
            {/* Left: Hamburger */}
            <TouchableOpacity
                style={styles.hamburgerBtn}
                onPress={handleHamburger}
                activeOpacity={0.7}
            >
                <View style={styles.line} />
                <View style={[styles.line, styles.lineMid]} />
                <View style={styles.line} />
            </TouchableOpacity>

            {/* Center: Title */}
            <Text style={[styles.title, { color: textColor }]} numberOfLines={1} ellipsizeMode="tail">
                {title}
            </Text>

            {/* Right: Action button or spacer */}
            <View style={styles.rightBox}>
                {rightContent || null}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 11,
        marginBottom: 8,
    },
    hamburgerBtn: {
        width: 38,
        height: 38,
        borderRadius: 9,
        backgroundColor: 'rgba(99,102,241,0.13)',
        borderWidth: 1,
        borderColor: 'rgba(99,102,241,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        flexShrink: 0,
    },
    line: {
        width: 17,
        height: 2.5,
        backgroundColor: '#818cf8',
        borderRadius: 2,
        marginVertical: 2,
    },
    lineMid: {
        width: 11,
        alignSelf: 'flex-start',
    },
    title: {
        fontSize: 17,
        fontWeight: '700',
        color: '#f8fafc',
        flex: 1,
        marginRight: 8,
    },
    rightBox: {
        flexShrink: 0,
        alignItems: 'flex-end',
    },
});

export default ScreenHeader;
