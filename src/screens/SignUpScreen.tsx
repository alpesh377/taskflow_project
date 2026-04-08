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
  navigation: NativeStackNavigationProp<AuthStackParamList, 'SignUp'>;
};

import {SafeAreaView} from 'react-native-safe-area-context';

export function SignUpScreen({navigation}: Props) {
  const {signUp, isSubmitting, error, clearError} = useAuth();

  return (
    <SafeAreaView className="flex-1 bg-slate-900">
      <AuthForm
        mode="signup"
        onSubmit={signUp}
        loading={isSubmitting}
        error={error}
        onClearError={clearError}
        onSwitchMode={() => navigation.navigate('Login')}
      />
    </SafeAreaView>
  );
}
