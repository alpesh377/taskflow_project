import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {View, Text, TouchableOpacity, ActivityIndicator, Keyboard, ScrollView, Pressable} from 'react-native';
import DatePicker from 'react-native-date-picker';
import {format, isPast, isToday} from 'date-fns';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetTextInput,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import {useColorScheme} from 'nativewind';

type Props = {
  bottomSheetRef: React.RefObject<BottomSheet | null>;
  onSubmit: (taskData: {title: string; description: string; status: string; priority: string; due_date: string | null}, id?: string) => Promise<void>;
  loading?: boolean;
  task?: import('../types').Task | null;
  onClose?: () => void;
};

export function AddTaskSheet({bottomSheetRef, onSubmit, loading, task, onClose}: Props) {
  const {colorScheme} = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setPriority(task.priority);
      setDueDate(task.due_date ? new Date(task.due_date) : null);
    } else {
      setTitle('');
      setDescription('');
      setStatus('pending');
      setPriority('medium');
      setDueDate(null);
    }
  }, [task]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        opacity={0.6}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
      />
    ),
    []
  );

  const handleClose = () => {
    Keyboard.dismiss();
    onClose?.();
    bottomSheetRef.current?.close();
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (dueDate && isPast(dueDate) && !isToday(dueDate)) {
      setError('Due date cannot be in the past');
      return;
    }
    setError(null);
    try {
      await onSubmit(
        {
          title: title.trim(),
          description,
          status,
          priority,
          due_date: dueDate ? dueDate.toISOString() : null,
        },
        task?.id
      );
      if (!task) {
        setTitle('');
        setDescription('');
        setStatus('pending');
        setPriority('medium');
        setDueDate(null);
      }
      handleClose();
    } catch (err) {}
  };

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={['85%']}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={{backgroundColor: isDark ? '#0f172a' : '#ffffff'}}
      handleIndicatorStyle={{backgroundColor: isDark ? '#334155' : '#cbd5e1'}}
      onClose={handleClose}
    >
      <BottomSheetView className="flex-1 px-6 pt-4 pb-8 bg-white dark:bg-slate-900">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-black text-slate-900 dark:text-slate-100">
            {task ? 'Edit Task' : 'New Task'}
          </Text>
          <Pressable onPress={handleClose} className="p-2 active:opacity-50">
            <Text className="text-slate-500 font-bold">✕</Text>
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          <View className="mb-6">
            <Text className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mb-3 ml-1">
              Title
            </Text>
            <BottomSheetTextInput
              placeholder="What needs to be done?"
              placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
              className="bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-5 py-4 rounded-2xl text-base border border-slate-200 dark:border-slate-700/50"
              value={title}
              onChangeText={setTitle}
              autoFocus
            />
          </View>

          <View className="mb-6">
            <Text className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mb-3 ml-1">
              Description (Optional)
            </Text>
            <BottomSheetTextInput
              placeholder="Add more details..."
              placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
              multiline
              numberOfLines={3}
              className="bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-5 py-4 rounded-2xl text-base border border-slate-200 dark:border-slate-700/50 min-h-[100px]"
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
            />
          </View>

          <View className="mb-6">
            <Text className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mb-3 ml-1">
              Priority
            </Text>
            <View className="flex-row justify-between gap-3">
              {[
                {id: 'low', label: 'Low', activeColor: 'bg-slate-200 dark:bg-slate-600', activeText: 'text-slate-900 dark:text-white'},
                {id: 'medium', label: 'Medium', activeColor: 'bg-amber-600', activeText: 'text-white'},
                {id: 'high', label: 'High', activeColor: 'bg-red-600', activeText: 'text-white'},
              ].map((p) => (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => setPriority(p.id as any)}
                  activeOpacity={0.7}
                  className={`flex-1 py-3.5 rounded-2xl items-center border ${
                    priority === p.id 
                      ? `${p.activeColor} border-transparent shadow-md` 
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700/50'
                  }`}
                >
                  <Text className={`font-bold text-xs ${priority === p.id ? p.activeText : 'text-slate-400 dark:text-slate-500'}`}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View className="mb-10">
            <Text className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mb-3 ml-1">
              Due Date
            </Text>
            <Pressable
              onPress={() => setDatePickerOpen(true)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 p-5 rounded-2xl flex-row justify-between items-center active:opacity-70"
            >
              <View className="flex-row items-center">
                <Text className="text-xl mr-3">📅</Text>
                <Text className={`text-base font-medium ${dueDate ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'}`}>
                  {dueDate ? format(dueDate, 'EEEE, MMM d, yyyy') : 'No date set'}
                </Text>
              </View>
              {dueDate && (
                <Pressable onPress={() => setDueDate(null)} className="p-2">
                  <Text className="text-slate-500 font-bold">✕</Text>
                </Pressable>
              )}
            </Pressable>
          </View>

          <Pressable
            onPress={handleSubmit}
            disabled={loading || !title.trim()}
            className={`${
              loading || !title.trim() ? 'bg-slate-200 dark:bg-slate-800' : 'bg-sky-600 active:bg-sky-700'
            } py-5 rounded-[24px] items-center mb-4 shadow-lg shadow-sky-600/10`}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-black text-lg">
                {task ? 'Update Task' : 'Create Task'}
              </Text>
            )}
          </Pressable>
        </ScrollView>

        <DatePicker
          modal
          open={datePickerOpen}
          date={dueDate || new Date()}
          mode="date"
          minimumDate={new Date()}
          theme={isDark ? 'dark' : 'light'}
          onConfirm={(date) => {
            setDatePickerOpen(false);
            setDueDate(date);
          }}
          onCancel={() => {
            setDatePickerOpen(false);
          }}
        />
      </BottomSheetView>
    </BottomSheet>
  );
}
