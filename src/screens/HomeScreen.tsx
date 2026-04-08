import {useRef, useCallback, useMemo, useState, useEffect} from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  Alert,
  RefreshControl,
  Pressable,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import BottomSheet, {BottomSheetBackdrop, BottomSheetView} from '@gorhom/bottom-sheet';
import {Swipeable} from 'react-native-gesture-handler';
import {useAuth} from '../hooks/useAuth';
import {useTasks} from '../hooks/useTasks';
import {Task} from '../types';
import {StatusCircle} from '../components/ui/StatusCircle';
import {AddTaskSheet} from '../components/AddTaskSheet';
import {SafeAreaView} from 'react-native-safe-area-context';
import {format, isPast, isToday} from 'date-fns';
import {useColorScheme} from 'nativewind';
import {NotificationService} from '../lib/notifications';


type FilterType = 'all' | 'pending' | 'in_progress' | 'completed';
type SortType = 'newest' | 'oldest' | 'due_soon';
type PriorityFilterType = 'all' | 'high' | 'medium' | 'low';

export function HomeScreen() {
  const {user, signOut} = useAuth();
  const {colorScheme, toggleColorScheme} = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const {
    tasks,
    loading: tasksLoading,
    isAdding,
    refreshing,
    addTask,
    updateTask,
    deleteTask,
    fetchTasks,
  } = useTasks();

  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortType>('newest');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilterType>('all');
  const [snackbar, setSnackbar] = useState<{show: boolean; taskId: string; prevStatus: Task['status']} | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const filterSheetRef = useRef<BottomSheet>(null);
  const snackbarTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize Notifications
  useEffect(() => {
    NotificationService.init();
    NotificationService.requestPermission();
  }, []);

  // Auto-dismiss snackbar
  useEffect(() => {
    if (snackbar?.show) {
      if (snackbarTimer.current) clearTimeout(snackbarTimer.current);
      snackbarTimer.current = setTimeout(() => {
        setSnackbar(null);
      }, 3000);
    }
    return () => {
      if (snackbarTimer.current) clearTimeout(snackbarTimer.current);
    };
  }, [snackbar]);

  const handleAddTask = async (
    taskData: {title: string; description: string; status: string; priority: string; due_date: string | null}, 
    id?: string
  ) => {
    try {
      if (id) {
        await updateTask(id, taskData as any);
      } else {
        await addTask(taskData as any);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleUpdateStatus = async (id: string, nextStatus: Task['status'], prevStatus?: Task['status']) => {
    try {
      if (nextStatus === 'completed' && prevStatus) {
        setSnackbar({show: true, taskId: id, prevStatus});
      }
      await updateTask(id, {status: nextStatus});
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleEditTask = (task: Task) => {
    setSelectedTask(task);
    bottomSheetRef.current?.expand();
  };

  const handleUndo = async () => {
    if (snackbar) {
      try {
        await updateTask(snackbar.taskId, {status: snackbar.prevStatus});
        setSnackbar(null);
      } catch (err: any) {
        Alert.alert('Error', err.message);
      }
    }
  };

  const activeTasks = useMemo(() => tasks.filter(t => t.status !== 'completed'), [tasks]);
  const completedTasks = useMemo(() => tasks.filter(t => t.status === 'completed'), [tasks]);

  const filteredTasks = useMemo(() => {
    let result = tasks;
    
    // Status Filter
    if (filter !== 'all') {
      result = result.filter(t => t.status === filter);
    }
    
    // Priority Filter
    if (priorityFilter !== 'all') {
      result = result.filter(t => t.priority === priorityFilter);
    }
    
    // Search Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(t => 
        t.title.toLowerCase().includes(query) || 
        t.description?.toLowerCase().includes(query)
      );
    }

    // Sorting
    return [...result].sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortBy === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortBy === 'due_soon') {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      return 0;
    });
  }, [tasks, filter, searchQuery, sortBy, priorityFilter]);

  const userInitials = user?.email?.substring(0, 2).toUpperCase() || 'UN';

  const renderFilterChip = (type: FilterType, label: string) => {
    const isActive = filter === type;
    return (
      <Pressable 
        onPress={() => setFilter(type)}
        className={`px-4 py-2 rounded-full mr-2 border ${
          isActive 
            ? 'bg-sky-100 dark:bg-sky-900 border-sky-400 dark:border-sky-600' 
            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
        }`}
      >
        <Text className={`text-xs font-bold ${
          isActive 
            ? 'text-sky-700 dark:text-sky-300' 
            : 'text-slate-500 dark:text-slate-400'
        }`}>
          {label}
        </Text>
      </Pressable>
    );
  };

  const renderRightActions = (id: string) => (
    <View className="flex-row h-full mb-3 ml-2">
      <TouchableOpacity
        onPress={() => handleDeleteTask(id)}
        className="bg-red-500/90 w-24 rounded-2xl justify-center items-center h-full active:bg-red-600"
      >
        <Text className="text-white text-xl mb-1">🗑️</Text>
        <Text className="text-white text-[10px] font-black uppercase">Delete</Text>
      </TouchableOpacity>
    </View>
  );

  const renderLeftActions = (id: string) => (
    <View className="flex-row h-full mb-3 mr-2">
      <View className="bg-sky-500/90 w-24 rounded-2xl justify-center items-center h-full">
        <Text className="text-white text-xl mb-1">✔️</Text>
        <Text className="text-white text-[10px] font-black uppercase">Complete</Text>
      </View>
    </View>
  );

  const handleDeleteTask = (id: string) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTask(id);
              setSnackbar({show: true, taskId: id, prevStatus: 'pending'}); 
            } catch (err: any) {
              Alert.alert('Error', err.message);
            }
          },
        },
      ]
    );
  };

  const renderTask = ({item}: {item: Task}) => {
    const isDone = item.status === 'completed';
    const nextCycle: Record<Task['status'], Task['status']> = {
      pending: 'in_progress',
      in_progress: 'completed',
      completed: 'pending',
    };

    const dueDate = item.due_date ? new Date(item.due_date) : null;
    const isOverdue = dueDate && isPast(dueDate) && !isToday(dueDate) && !isDone;

    const getPriorityColor = (p: string) => {
      switch (p) {
        case 'high': return 'border-l-red-500';
        case 'medium': return 'border-l-amber-500';
        case 'low': return 'border-l-slate-300 dark:border-l-slate-700';
        default: return 'border-l-transparent';
      }
    };

    return (
      <Swipeable
        renderRightActions={() => !isDone ? renderRightActions(item.id) : null}
        renderLeftActions={() => !isDone ? renderLeftActions(item.id) : null}
        friction={2}
        rightThreshold={40}
        leftThreshold={40}
        overshootRight={false}
        onSwipeableOpen={(direction) => {
          if (direction === 'left') {
            handleUpdateStatus(item.id, 'completed', item.status);
          }
        }}
      >
        <Pressable
          onPress={() => handleEditTask(item)}
          className={`${
            isDone 
              ? 'bg-slate-50 dark:bg-slate-900/50 shadow-none' 
              : 'bg-white dark:bg-slate-800 shadow-sm'
          } p-4 mx-4 mb-3 rounded-2xl border-l-[6px] border ${
            isDone 
              ? 'border-slate-200 dark:border-slate-800' 
              : 'border-slate-100 dark:border-slate-700/50'
          } ${getPriorityColor(item.priority)} flex-row items-center active:opacity-80`}
        >
          <StatusCircle 
            status={item.status} 
            onPress={() => handleUpdateStatus(item.id, nextCycle[item.status], item.status)} 
          />
          <View className="flex-1 ml-4">
            <Text className={`text-base font-medium ${
              isDone 
                ? 'text-slate-400 dark:text-slate-500 line-through' 
                : 'text-slate-900 dark:text-slate-100'
            }`}>
              {item.title}
            </Text>
            <View className="flex-row items-center mt-0.5">
              <Text className="text-slate-500 dark:text-slate-400 text-xs">
                {format(new Date(item.created_at), 'MMM d')}
              </Text>
              {item.due_date && (
                <>
                  <Text className="text-slate-300 dark:text-slate-600 text-xs mx-1.5">•</Text>
                  <Text className={`text-xs font-semibold ${isOverdue ? 'text-red-500' : 'text-slate-600 dark:text-slate-400'}`}>
                    {isToday(new Date(item.due_date)) ? 'Today' : format(new Date(item.due_date), 'MMM d')}
                  </Text>
                </>
              )}
            </View>
          </View>
          <View className={`px-2.5 py-1 rounded-lg ${
            isDone ? 'bg-slate-100 dark:bg-slate-950/50' :
            item.status === 'in_progress' ? 'bg-sky-100 dark:bg-sky-900/40' : 'bg-slate-50 dark:bg-slate-850'
          }`}>
            <Text className={`text-[10px] font-bold uppercase ${
              isDone ? 'text-slate-400 dark:text-slate-600' :
              item.status === 'in_progress' ? 'text-sky-600 dark:text-sky-300' : 'text-slate-600 dark:text-slate-300'
            }`}>
              {item.status.replace('_', ' ')}
            </Text>
          </View>
        </Pressable>
      </Swipeable>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <View className="bg-white dark:bg-slate-800 px-6 py-4 flex-row justify-between items-center border-b border-slate-100 dark:border-slate-700">
        <View className="flex-row items-center">
          <Image 
            source={require('../assets/logo.png')} 
            style={{ width: 34, height: 34, borderRadius: 10 }}
            className="mr-3"
          />
          <View>
            <Text className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest ring-offset-slate-200">TaskFlow</Text>
            <Text className="text-slate-900 dark:text-slate-100 text-lg font-bold">{user?.email?.split('@')[0]}</Text>
          </View>
        </View>
        
        <View className="flex-row items-center gap-x-3">
          <Pressable 
            onPress={toggleColorScheme}
            className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl items-center justify-center border border-slate-200 dark:border-slate-600 active:scale-95"
          >
            <Text className="text-lg">{isDark ? '🌙' : '☀️'}</Text>
          </Pressable>
          <Pressable 
            onLongPress={signOut}
            className="w-10 h-10 bg-sky-600 rounded-xl items-center justify-center border-2 border-slate-100 dark:border-slate-700 shadow-sm active:opacity-80"
          >
            <Text className="text-white text-xs font-bold">{userInitials}</Text>
          </Pressable>
        </View>
      </View>

      {/* Search Bar & Filter Button */}
      <View className="px-6 py-2 flex-row items-center gap-x-3">
        <View className="flex-1 flex-row items-center bg-white dark:bg-slate-800 rounded-2xl px-4 py-1 border border-slate-200 dark:border-slate-700 shadow-sm">
          <Text className="text-slate-400 mr-2">🔍</Text>
          <TextInput
            placeholder="Search tasks..."
            placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
            className="flex-1 h-11 text-slate-900 dark:text-slate-100 text-sm"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
        </View>
        <Pressable 
          onPress={() => filterSheetRef.current?.expand()}
          className="bg-white dark:bg-slate-800 w-12 h-11 rounded-2xl border border-slate-200 dark:border-slate-700 items-center justify-center shadow-sm active:bg-slate-100 dark:active:bg-slate-700"
        >
          <Text className="text-lg">⚙️</Text>
        </Pressable>
      </View>

      {/* Filter Chips */}
      <View className="py-2">
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingHorizontal: 16}}
        >
          {renderFilterChip('all', 'All')}
          {renderFilterChip('pending', 'Pending')}
          {renderFilterChip('in_progress', 'Progress')}
          {renderFilterChip('completed', 'Done')}
        </ScrollView>
      </View>

      {/* Task List */}
      {tasksLoading && !refreshing && tasks.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#63BAF0" />
        </View>
      ) : (
        <ScrollView 
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchTasks(true)}
              tintColor="#63BAF0"
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {/* My Tasks Label */}
          {filter === 'all' && activeTasks.length > 0 && (
            <View className="px-6 mb-4 mt-4 flex-row items-center">
              <Text className="text-slate-900 dark:text-slate-100 text-xl font-black">My Tasks</Text>
              <View className="bg-slate-200 dark:bg-slate-700 px-2.5 py-0.5 rounded-full ml-3">
                <Text className="text-slate-600 dark:text-slate-300 text-xs font-bold">{activeTasks.length}</Text>
              </View>
            </View>
          )}

          {/* Active / Filtered Tasks */}
          {(filter === 'all' ? activeTasks : filteredTasks).map(item => (
            <View key={item.id}>{renderTask({item})}</View>
          ))}

          {/* Completed Section (Only in 'all' view) */}
          {filter === 'all' && completedTasks.length > 0 && (
            <>
              <Text className="text-slate-500 dark:text-slate-600 text-xs font-bold px-6 pb-2 pt-6 uppercase tracking-wider">
                Completed
              </Text>
              {completedTasks.map(item => (
                <View key={item.id}>{renderTask({item})}</View>
              ))}
            </>
          )}

          {tasks.length === 0 && (
            <View className="flex-1 items-center justify-center mt-20 px-10">
              <View className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full items-center justify-center mb-6">
                <Image 
                  source={require('../assets/logo.png')} 
                  style={{ width: 40, height: 40, opacity: 0.3 }}
                />
              </View>
              <Text className="text-slate-400 dark:text-slate-300 text-lg font-bold text-center">No tasks yet</Text>
              <Text className="text-slate-500 text-sm text-center mt-2">
                Tap the + button to add your first task and stay organized.
              </Text>
            </View>
          )}
          <View className="h-32" />
        </ScrollView>
      )}

      {/* Undo Snackbar */}
      {snackbar?.show && (
        <View className="absolute bottom-24 left-0 right-0 px-4">
          <View className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex-row justify-between items-center shadow-2xl">
            <Text className="text-slate-900 dark:text-slate-200 text-sm font-medium">Task updated</Text>
            <TouchableOpacity onPress={handleUndo}>
              <Text className="text-sky-600 dark:text-sky-400 font-bold text-sm">Undo</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Add Task Sheet */}
      <AddTaskSheet 
        bottomSheetRef={bottomSheetRef} 
        onSubmit={handleAddTask} 
        loading={isAdding}
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
      />

      {/* Filter & Sort Bottom Sheet */}
      <BottomSheet
        ref={filterSheetRef}
        index={-1}
        snapPoints={['50%']}
        enablePanDownToClose
        backdropComponent={(props) => (
          <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.6} />
        )}
        backgroundStyle={{backgroundColor: isDark ? '#1e293b' : '#ffffff'}}
        handleIndicatorStyle={{backgroundColor: isDark ? '#475569' : '#cbd5e1'}}
      >
        <BottomSheetView className="px-6 pt-2 pb-8 bg-white dark:bg-slate-800">
          <Text className="text-slate-900 dark:text-white text-xl font-bold mb-6">Filter & Sort</Text>
          
          <Text className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mb-3">Sort By</Text>
          <View className="flex-row flex-wrap gap-2 mb-6">
            {[
              {id: 'newest', label: 'Newest First'},
              {id: 'oldest', label: 'Oldest First'},
              {id: 'due_soon', label: 'Due Soon'},
            ].map(item => (
              <Pressable
                key={item.id}
                onPress={() => setSortBy(item.id as SortType)}
                className={`px-4 py-2 rounded-full border ${
                  sortBy === item.id 
                    ? 'bg-sky-600 border-sky-500' 
                    : 'bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600'
                }`}
              >
                <Text className={`text-xs ${sortBy === item.id ? 'text-white font-bold' : 'text-slate-500 dark:text-slate-400'}`}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mb-3">Priority</Text>
          <View className="flex-row flex-wrap gap-2 mb-8">
            {[
              {id: 'all', label: 'All'},
              {id: 'high', label: '🔴 High'},
              {id: 'medium', label: '🟡 Medium'},
              {id: 'low', label: '⚪ Low'},
            ].map(item => (
              <Pressable
                key={item.id}
                onPress={() => setPriorityFilter(item.id as PriorityFilterType)}
                className={`px-4 py-2 rounded-full border ${
                  priorityFilter === item.id 
                    ? 'bg-sky-600 border-sky-500' 
                    : 'bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600'
                }`}
              >
                <Text className={`text-xs ${priorityFilter === item.id ? 'text-white font-bold' : 'text-slate-500 dark:text-slate-400'}`}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={() => filterSheetRef.current?.close()}
            className="bg-sky-600 dark:bg-sky-500 rounded-xl py-3.5 items-center shadow-lg shadow-sky-600/20"
          >
            <Text className="text-white font-bold">Apply Filters</Text>
          </Pressable>
        </BottomSheetView>
      </BottomSheet>

      {/* FAB */}
      <View className="absolute bottom-10 right-8">
        <Pressable
          onPress={() => bottomSheetRef.current?.expand()}
          className="w-14 h-14 bg-sky-500 rounded-full items-center justify-center shadow-xl shadow-sky-500/50 active:scale-95"
        >
          <Text className="text-white text-3xl font-light">+</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
