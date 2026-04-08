import React, {useEffect} from 'react';
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Keyboard,
  Image,
} from 'react-native';
import Animated, {FadeIn, FadeInDown} from 'react-native-reanimated';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useColorScheme} from 'nativewind';
import {loginSchema, signupSchema, LoginData, SignupData} from '../schemas/auth';
import {Input} from './ui/Input';
import {Button} from './ui/Button';
import {SafeAreaView} from 'react-native-safe-area-context';

interface AuthFormProps {
  mode: 'login' | 'signup';
  onSubmit: (email: string, password: string) => Promise<void>;
  loading: boolean;
  error: string | null;
  onClearError: () => void;
  onSwitchMode: () => void;
}

export function AuthForm({
  mode,
  onSubmit,
  loading,
  error,
  onClearError,
  onSwitchMode,
}: AuthFormProps) {
  const schema = mode === 'login' ? loginSchema : signupSchema;

  const {
    control,
    handleSubmit,
    formState: {errors},
    reset,
    watch,
  } = useForm<SignupData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  // Clear errors and reset form when switching modes
  useEffect(() => {
    onClearError();
    reset({
      email: '',
      password: '',
      confirmPassword: '',
    });
  }, [mode, onClearError, reset]);

  // Clear error message as soon as any field is changed
  useEffect(() => {
    const subscription = watch(() => {
      if (error) {
        onClearError();
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, error, onClearError]);

  const {colorScheme} = useColorScheme();
  const isDark = colorScheme === 'dark';

  const onFormSubmit = async (data: any) => {
    Keyboard.dismiss();
    await onSubmit(data.email.trim(), data.password);
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-900">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{flexGrow: 1}}
          keyboardShouldPersistTaps="handled"
          className="flex-1 px-8"
        >
          <View className="flex-1 justify-center py-12">
            {/* Header / Logo */}
            <Animated.View 
              entering={FadeInDown.duration(800).springify()}
              className="items-center mb-10"
            >
              <View className="bg-white dark:bg-slate-800 p-4 rounded-[32px] border border-slate-200 dark:border-slate-700 shadow-2xl mb-6">
                <Image 
                  source={require('../assets/logo.png')} 
                  style={{ width: 80, height: 80, borderRadius: 16 }}
                />
              </View>
              <Text className="text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tight text-center">
                Task<Text className="text-sky-500">Flow</Text>
              </Text>
              <Text className="text-slate-600 dark:text-slate-400 text-sm mt-2 text-center font-medium">
                {mode === 'login' 
                  ? 'Great to see you again! 👋' 
                  : 'Start your journey to organized bliss. ✨'}
              </Text>
            </Animated.View>

            {/* Form Card */}
            <Animated.View 
              entering={FadeInDown.delay(200).duration(800)}
              className="bg-white dark:bg-slate-800 p-7 rounded-[40px] border border-slate-100 dark:border-slate-700/50 shadow-2xl"
            >
              {/* Error Message */}
              {error && (
                <View className="bg-red-500/10 border border-red-500/20 rounded-2xl px-4 py-3 mb-6">
                  <Text className="text-red-400 text-xs text-center font-medium">
                    {error}
                  </Text>
                </View>
              )}

              <Input
                label="Email"
                control={control}
                name="email"
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                error={errors.email?.message}
              />

              <Input
                label="Password"
                control={control}
                name="password"
                placeholder="••••••••"
                secureTextEntry
                editable={!loading}
                error={errors.password?.message}
              />

              {mode === 'signup' && (
                <Input
                  label="Confirm Password"
                  control={control}
                  name="confirmPassword"
                  placeholder="••••••••"
                  secureTextEntry
                  editable={!loading}
                  error={errors.confirmPassword?.message}
                />
              )}

              <Button
                label={mode === 'login' ? 'Sign In' : 'Create Account'}
                onPress={handleSubmit(onFormSubmit)}
                loading={loading}
                className="mt-4 py-4 rounded-2xl bg-sky-600 active:bg-sky-700"
              />

              {/* Switch Mode */}
              <View className="mt-8 flex-row justify-center items-center">
                <Text className="text-slate-500 dark:text-slate-400 text-sm">
                  {mode === 'login' ? "New here? " : "Already have an account? "}
                </Text>
                <TouchableOpacity onPress={onSwitchMode} disabled={loading} className="px-2 py-1">
                  <Text className="text-sky-600 dark:text-sky-400 font-bold text-sm tracking-wide">
                    {mode === 'login' ? 'Join TaskFlow' : 'Sign In Now'}
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
