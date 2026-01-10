const supabase = require('../config/db');

// Helper to get today's date string (YYYY-MM-DD) and day name
const getTodayInfo = () => {
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const day = days[now.getDay()];
    return { date, day };
};

exports.createTask = async (req, res) => {
    console.log("Received new task payload:", req.body);
    const { title, description, scheduleType, scheduleValue, tags, priority } = req.body;
    console.log(`Priority Field Debug: Value=${priority}, Type=${typeof priority}`);
    const userId = req.user.id;

    if (!title || !scheduleType || !scheduleValue) {
        return res.status(400).json({ error: 'Title, scheduleType, and scheduleValue are required' });
    }

    try {
        const { data: task, error } = await supabase
            .from('tasks')
            .insert([{
                user_id: userId,
                title,
                description,
                schedule_type: scheduleType,
                schedule_value: scheduleValue,
                tags: tags || [], // Store tags, default to empty array
                priority: priority || false,
                completed: false
            }])
            .select()
            .single();

        if (error) {
            console.error('Create Task Error:', error);
            return res.status(500).json({ error: 'Failed to create task' });
        }

        console.log("Supabase Insert Result:", task);
        if (task && task.priority === undefined) {
            console.error("CRITICAL ERROR: 'priority' field is missing from the returned task. Check your Database Schema!");
        }

        res.status(201).json(task);
    } catch (err) {
        console.error("Server Error in createTask:", err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getTasks = async (req, res) => {
    const userId = req.user.id;

    try {
        const { data: tasks, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', userId)
            .eq('user_id', userId)
            .order('priority', { ascending: false })
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch tasks' });
    }
};

exports.getTasksToday = async (req, res) => {
    const userId = req.user.id;
    const { date, day } = getTodayInfo();

    try {
        // Fetch tasks matching today's date OR today's day of week
        // Supabase OR syntax: or=(column.eq.value,column.eq.value)
        const { data: tasks, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', userId)
            .or(`and(schedule_type.eq.date,schedule_value.eq.${date}),and(schedule_type.eq.day,schedule_value.eq.${day})`)
            .or(`and(schedule_type.eq.date,schedule_value.eq.${date}),and(schedule_type.eq.day,schedule_value.eq.${day})`)
            .order('priority', { ascending: false })
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(tasks);
    } catch (err) {
        console.error('Get Today Tasks Error:', err);
        res.status(500).json({ error: 'Failed to fetch tasks for today' });
    }
};

exports.getTasksByDate = async (req, res) => {
    const userId = req.user.id;
    const { date } = req.params;

    try {
        // This endpoint explicitly asks for tasks scheduled on a specific DATE.
        // It generally implies skipping 'day' type tasks unless we want to include them if the date matches that day.
        // For simplicity, following requirement "GET /api/tasks/date/:date", we'll just return tasks with schedule_type='date' and value=date.
        // Unless we want to support showing recurring tasks for that date too?
        // Requirement 3: "API should allow filtering tasks by: Today, Selected date, Day of week".
        // Usually "Selected Date" (e.g. Calendar click) should probably show both Date-specific tasks AND recurring tasks for that day of week.
        // Let's implement that smarter logic.

        const targetDate = new Date(date);
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayOfWeek = days[targetDate.getDay()]; // Note: getDay() uses local time of the server if not careful, but date string is usually YYYY-MM-DD.
        // If date is "2026-01-10", new Date("2026-01-10") might be UTC.
        // Ideally we use a library or precise parsing. for "YYYY-MM-DD" Date.parse often treats as UTC.

        // Let's assume input is simple YYYY-MM-DD.
        // We really want to find tasks with schedule_value = date (type 'date') OR schedule_value = dayOfWeek (type 'day').

        const { data: tasks, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', userId)
            .or(`and(schedule_type.eq.date,schedule_value.eq.${date}),and(schedule_type.eq.day,schedule_value.eq.${dayOfWeek})`)
            .or(`and(schedule_type.eq.date,schedule_value.eq.${date}),and(schedule_type.eq.day,schedule_value.eq.${dayOfWeek})`)
            .order('priority', { ascending: false })
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(tasks);
    } catch (err) {
        console.error('Get Tasks By Date Error:', err);
        res.status(500).json({ error: `Failed to fetch tasks for ${date}` });
    }
};

exports.getTasksByDay = async (req, res) => {
    const userId = req.user.id;
    const { day } = req.params;

    try {
        const { data: tasks, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', userId)
            .eq('schedule_type', 'day')
            .eq('schedule_value', day)
            .eq('schedule_value', day)
            .order('priority', { ascending: false })
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: `Failed to fetch tasks for ${day}` });
    }
};

exports.updateTask = async (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    const userId = req.user.id;

    try {
        const { data: task, error } = await supabase
            .from('tasks')
            .update(updates)
            .eq('id', id)
            .eq('user_id', userId) // Security: ensure user owns task
            .select()
            .single();

        if (error) throw error;
        if (!task) return res.status(404).json({ error: 'Task not found' });

        res.json(task);
    } catch (err) {
        res.status(500).json({ error: 'Failed to update task' });
    }
};

exports.deleteTask = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', id)
            .eq('user_id', userId);

        if (error) throw error;

        res.json({ message: 'Task deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete task' });
    }
};
