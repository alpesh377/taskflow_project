import React from 'react';
import {View} from 'react-native';
import {useAuth} from '../hooks/useAuth';
import {AuthForm} from '../components/AuthForm';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';

type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
};

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'>;
};

import {SafeAreaView} from 'react-native-safe-area-context';

export function LoginScreen({navigation}: Props) {
  const {signIn, isSubmitting, error, clearError} = useAuth();

  return (
    <SafeAreaView className="flex-1 bg-slate-900">
      <AuthForm
        mode="login"
        onSubmit={signIn}
        loading={isSubmitting}
        error={error}
        onClearError={clearError}
        onSwitchMode={() => navigation.navigate('SignUp')}
      />
    </SafeAreaView>
  );
}
