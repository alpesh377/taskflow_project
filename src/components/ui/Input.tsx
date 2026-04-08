import React from 'react';
import {
  View,
  Text,
  TextInput,
  TextInputProps,
} from 'react-native';
import {Controller, Control, FieldValues, Path} from 'react-hook-form';

import {colors} from '../../theme/colors';

interface InputProps<T extends FieldValues> extends TextInputProps {
  control: Control<T> | any;
  name: Path<T>;
  label?: string;
  error?: string;
  className?: string;
}

export function Input<T extends FieldValues>({
  control,
  name,
  label,
  error,
  className = '',
  ...props
}: InputProps<T>) {
  return (
    <View className={`mb-4 ${className}`}>
      {label && (
        <Text className="text-sm font-medium text-slate-200 mb-2 ml-1">
          {label}
        </Text>
      )}
      <Controller
        control={control}
        name={name}
        render={({field: {onChange, onBlur, value}}) => (
          <TextInput
            className={`bg-slate-800 border ${
              error ? 'border-red-400' : 'border-slate-700'
            } rounded-xl px-4 py-3.5 text-base text-slate-50`}
            placeholderTextColor={colors.slate[400]}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            selectionColor={colors.sky[400]}
            {...props}
          />
        )}
      />
      {error && (
        <Text className="text-red-400 text-xs mt-1 ml-1">{error}</Text>
      )}
    </View>
  );
}
