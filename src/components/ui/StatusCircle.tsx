import React from 'react';
import {Text, View, Pressable} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import {Task} from '../../types';

interface StatusCircleProps {
  status: Task['status'] | 'done'; // handling 'done' specifically as per prompt
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function StatusCircle({status, onPress}: StatusCircleProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const handlePress = () => {
    // Trigger Haptic
    ReactNativeHapticFeedback.trigger('impactLight');

    // Trigger Animation: 1 -> 0.75 -> 1
    scale.value = withSequence(
      withTiming(0.75, {duration: 100}),
      withSpring(1, {damping: 10, stiffness: 100})
    );

    onPress();
  };

  const renderContent = () => {
    switch (status) {
      case 'completed':
      case 'done':
        return (
          <View className="w-[22px] h-[22px] bg-sky-500 rounded-full items-center justify-center">
            <Text className="text-white text-[10px] font-bold">✓</Text>
          </View>
        );
      case 'in_progress':
        return (
          <View className="w-[22px] h-[22px] border-2 border-sky-400 rounded-full items-center justify-center">
            <View className="w-2 h-2 bg-sky-400 rounded-full" />
          </View>
        );
      default:
        return (
          <View className="w-[22px] h-[22px] border-2 border-slate-500 rounded-full" />
        );
    }
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      style={animatedStyle}
      className="items-center justify-center"
    >
      {renderContent()}
    </AnimatedPressable>
  );
}
