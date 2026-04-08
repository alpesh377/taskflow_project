import notifee, { TimestampTrigger, TriggerType } from '@notifee/react-native';

export const NotificationService = {
  async init() {
    // Required for Android
    await notifee.createChannel({
      id: 'task_reminders',
      name: 'Task Reminders',
      importance: 4, // High
    });
  },

  async requestPermission() {
    await notifee.requestPermission();
  },

  async scheduleTaskReminder(taskId: string, title: string, dueDate: Date) {
    if (!dueDate) return;

    // Schedule for 1 hour before, or now if it's too late
    let triggerTime = dueDate.getTime() - 60 * 60 * 1000;
    const now = Date.now();

    if (triggerTime <= now) {
      // If due in less than 1 hour, schedule for immediate or 5 mins from now
      triggerTime = now + 5 * 60 * 1000;
      // But don't schedule if it's already past the due date
      if (now > dueDate.getTime()) return;
    }

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: triggerTime,
    };

    await notifee.createTriggerNotification(
      {
        id: `reminder_${taskId}`,
        title: '🔔 Task Reminder',
        body: `Your task "${title}" is due soon!`,
        android: {
          channelId: 'task_reminders',
          smallIcon: 'ic_launcher', // Use the launcher icon
          pressAction: {
            id: 'default',
          },
        },
      },
      trigger
    );
  },

  async cancelTaskReminder(taskId: string) {
    await notifee.cancelNotification(`reminder_${taskId}`);
  }
};
