import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  TouchableOpacityProps,
} from 'react-native';

interface ButtonProps extends TouchableOpacityProps {
  label: string;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  className?: string;
  textClassName?: string;
}

export function Button({
  label,
  loading,
  variant = 'primary',
  className = '',
  textClassName = '',
  disabled,
  ...props
}: ButtonProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return 'bg-slate-700';
      case 'outline':
        return 'bg-transparent border border-sky-400';
      case 'ghost':
        return 'bg-transparent';
      case 'danger':
        return 'bg-red-500';
      default:
        return loading ? 'bg-sky-600' : 'bg-sky-400';
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'secondary':
        return 'text-slate-100';
      case 'outline':
        return 'text-sky-400';
      case 'ghost':
        return 'text-sky-400';
      case 'danger':
        return 'text-white';
      default:
        return 'text-slate-900';
    }
  };

  return (
    <TouchableOpacity
      className={`rounded-xl py-4 items-center justify-center flex-row ${getVariantStyles()} ${className}`}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#0D1620' : '#E8F4FD'} />
      ) : (
        <Text className={`text-base font-bold ${getTextColor()} ${textClassName}`}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}
