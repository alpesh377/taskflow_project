import {useState, useCallback, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {supabase} from '../lib/supabase';
import {Task, CreateTaskInput, UpdateTaskInput} from '../types';
import {useAuth} from './useAuth';
import {NotificationService} from '../lib/notifications';

const TASKS_CACHE_KEY = '@taskflow_tasks_cache';

export function useTasks() {
  const {user} = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Persistence helpers
  const saveTasksToCache = async (tasksToCache: Task[]) => {
    try {
      await AsyncStorage.setItem(TASKS_CACHE_KEY, JSON.stringify(tasksToCache));
    } catch (err) {
      console.error('useTasks: Cache save error', err);
    }
  };

  const loadCachedTasks = useCallback(async () => {
    if (!user) return;
    try {
      const cachedData = await AsyncStorage.getItem(TASKS_CACHE_KEY);
      if (cachedData) {
        setTasks(JSON.parse(cachedData));
        setLoading(false); // Stop "hard" loading if we have cache
      }
    } catch (err) {
      console.error('useTasks: Cache load error', err);
    }
  }, [user]);

  const fetchTasks = useCallback(async (isRefreshing = false) => {
    if (!user) return;
    
    if (isRefreshing) setRefreshing(true);
    else setLoading(true);
    
    setError(null);

    try {
      const {data, error: fetchError} = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', {ascending: false});

      if (fetchError) throw fetchError;
      
      const newTasks = data || [];
      setTasks(newTasks);
      await saveTasksToCache(newTasks);
    } catch (err: any) {
      console.error('useTasks: Error fetching tasks', err);
      setError(err.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  // Initial fetch: Load cache then revalidate
  useEffect(() => {
    if (user) {
      loadCachedTasks().then(() => fetchTasks());
    }
  }, [user, loadCachedTasks, fetchTasks]);

  const addTask = async (input: CreateTaskInput) => {
    if (!user) return;

    setIsAdding(true);
    setError(null);
    try {
      const {data, error: insertError} = await supabase
        .from('tasks')
        .insert([{
          ...input,
          user_id: user.id,
        }])
        .select()
        .single();

      if (insertError) throw insertError;
      
      const newTasks = [data, ...tasks];
      setTasks(newTasks);
      await saveTasksToCache(newTasks);

      // Schedule reminder if due date exists
      if (data.due_date) {
        await NotificationService.scheduleTaskReminder(data.id, data.title, new Date(data.due_date));
      }

      return data;
    } catch (err: any) {
      console.error('useTasks: Error adding task', err);
      setError(err.message || 'Failed to add task');
      throw err;
    } finally {
      setIsAdding(false);
    }
  };

  const updateTask = async (id: string, updates: UpdateTaskInput) => {
    // Optimistic Update
    const previousTasks = [...tasks];
    const updatedTasks = tasks.map(t => (t.id === id ? {...t, ...updates} : t));
    setTasks(updatedTasks);
    await saveTasksToCache(updatedTasks);
    setError(null);

    try {
      const {data, error: updateError} = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (updateError) throw updateError;
      
      // Sync with real data from server
      const finalTasks = tasks.map(t => (t.id === id ? data : t));
      setTasks(finalTasks);
      await saveTasksToCache(finalTasks);

      // Handle reminders: Update or Cancel if completed
      if (data.status === 'completed') {
        await NotificationService.cancelTaskReminder(id);
      } else if (data.due_date) {
        await NotificationService.scheduleTaskReminder(id, data.title, new Date(data.due_date));
      }

      return data;
    } catch (err: any) {
      // Rollback on error
      setTasks(previousTasks);
      await saveTasksToCache(previousTasks);
      console.error('useTasks: Error updating task', err);
      setError(err.message || 'Failed to update task');
      throw err;
    }
  };

  const deleteTask = async (id: string) => {
    // Optimistic Update
    const previousTasks = [...tasks];
    const filteredTasks = tasks.filter(t => t.id !== id);
    setTasks(filteredTasks);
    await saveTasksToCache(filteredTasks);
    setError(null);

    try {
      const {error: deleteError} = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await NotificationService.cancelTaskReminder(id);
    } catch (err: any) {
      // Rollback on error
      setTasks(previousTasks);
      await saveTasksToCache(previousTasks);
      console.error('useTasks: Error deleting task', err);
      setError(err.message || 'Failed to delete task');
      throw err;
    }
  };

  return {
    tasks,
    loading,
    isAdding,
    refreshing,
    error,
    fetchTasks,
    addTask,
    updateTask,
    deleteTask,
  };
}
