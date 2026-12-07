import React, { createContext, useContext, useState, useRef } from 'react';
import { Animated } from 'react-native';

const DrawerContext = createContext(null);

export const DrawerProvider = ({ children, navigationRef }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeScreen, setActiveScreen] = useState('Dashboard');
    const translateX = useRef(new Animated.Value(-300)).current;

    const openDrawer = () => {
        setIsOpen(true);
        Animated.timing(translateX, {
            toValue: 0,
            duration: 280,
            useNativeDriver: true,
        }).start();
    };

    const closeDrawer = (callback) => {
        Animated.timing(translateX, {
            toValue: -300,
            duration: 240,
            useNativeDriver: true,
        }).start(() => {
            setIsOpen(false);
            if (callback) callback();
        });
    };

    const navigateTo = (screenName) => {
        closeDrawer(() => {
            setActiveScreen(screenName);
            if (navigationRef && navigationRef.current) {
                navigationRef.current.navigate(screenName);
            }
        });
    };

    return (
        <DrawerContext.Provider
            value={{ isOpen, openDrawer, closeDrawer, navigateTo, activeScreen, setActiveScreen, translateX }}
        >
            {children}
        </DrawerContext.Provider>
    );
};

export const useDrawer = () => {
    const context = useContext(DrawerContext);
    if (!context) {
        throw new Error('useDrawer must be used within a DrawerProvider');
    }
    return context;
};

export default DrawerContext;
