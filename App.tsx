import React from 'react';
import {StatusBar} from 'react-native';
import {useColorScheme} from 'nativewind';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';
import {AuthProvider} from './src/context/AuthContext';
import {RootNavigator} from './src/navigation/RootNavigator';
import './global.css';

import {GestureHandlerRootView} from 'react-native-gesture-handler';

function App() {
  const {colorScheme} = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <NavigationContainer>
      <GestureHandlerRootView style={{flex: 1}}>
        <SafeAreaProvider>
          <StatusBar 
            barStyle={isDark ? 'light-content' : 'dark-content'} 
            backgroundColor={isDark ? '#0D1620' : '#EFF1F5'} 
          />
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </NavigationContainer>
  );
}

export default App;
