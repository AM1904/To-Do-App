import React, { useState, useEffect } from 'react';
import { LogOut, Plus, Calendar as CalendarIcon, Check, Trash2 } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";
import { API_BASE_URL } from "@/config";

export default function TodoApp({ user, onLogout }) {
    // State
    const [tasks, setTasks] = useState([]);

    // New Task State
    const [newTaskTitle, setNewTaskTitle] = useState("");
    const [scheduleType, setScheduleType] = useState("date"); // 'date' or 'day'
    const [newTaskDate, setNewTaskDate] = useState(new Date());
    const [newTaskDay, setNewTaskDay] = useState("Monday");
    const [newTag, setNewTag] = useState("");


    // Edit Task State
    const [editingTask, setEditingTask] = useState(null);

    // Load tasks
    const fetchTasks = async () => {
        let url = `${API_BASE_URL}/api/tasks`;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const sanitizedData = data.map(t => ({
                    ...t,
                    tags: Array.isArray(t.tags) ? t.tags : (t.tags ? [t.tags] : [])
                }));
                console.log("Fetched Tasks:", sanitizedData);
                setTasks(sanitizedData);
            } else if (res.status === 401) {
                onLogout();
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const addTask = async () => {
        if (!newTaskTitle) return;

        const token = localStorage.getItem('token');
        const scheduleValue = scheduleType === 'date'
            ? format(newTaskDate, 'yyyy-MM-dd')
            : newTaskDay;

        try {
            const res = await fetch(`${API_BASE_URL}/api/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: newTaskTitle,
                    scheduleType,
                    scheduleValue,
                    tags: [], // Tags no longer used in add
                    priority: false
                })
            });

            if (res.ok) {
                const newTask = await res.json();
                console.log("Created Task Server Response:", newTask);
                setNewTaskTitle("");
                fetchTasks();
            }
        } catch (err) { console.error(err); }
    };

    const updateTask = async (task) => {
        const token = localStorage.getItem('token');
        try {
            await fetch(`${API_BASE_URL}/api/tasks/${task.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(task)
            });
            setEditingTask(null);
            fetchTasks();
        } catch (err) { console.error(err); }
    }

    const toggleTask = async (id, completed) => {
        const token = localStorage.getItem('token');
        try {
            await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ completed: !completed })
            });
            fetchTasks();
        } catch (err) { console.error(err); }
    };

    const deleteTask = async (id) => {
        const token = localStorage.getItem('token');
        try {
            await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchTasks();
        } catch (err) { console.error(err); }
    };

    // --- Categorization Logic ---
    const getCategorizedTasks = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const categories = {
            overdue: [],
            today: [],
            tomorrow: [],
            thisWeek: [],
            later: []
        };

        tasks.forEach(task => {
            if (task.completed) {
                // Option: Put completed tasks in a separate list or keep them in categories? 
                // Usually check-off means done. taking them out of flow is better, or put at bottom.
                // For now, let's categorize them too, or maybe just "Done" category?
                // Request didn't specify, but usually "Overdue" shouldn't show completed items.
                // Let's dump completed tasks in "later" or skip? 
                // Let's show them in their respective date categories but marked done.
            }

            let taskDate = new Date(); // Default
            if (task.schedule_type === 'date') {
                taskDate = new Date(task.schedule_value);
                // Fix timezone offset issue for pure dates yyyy-mm-dd
                // Actually if string is 2023-01-01, new Date() treats as UTC, causing shift.
                // Better to compare strings or use helper.
                const [y, m, d] = task.schedule_value.split('-').map(Number);
                taskDate = new Date(y, m - 1, d);
            } else {
                // If 'day' type (weekly), we need to find next occurrence.
                // Simplify: just put in "This Week" or "Today" if matches.
                // For MVP of this request, treat 'day' tasks as 'This Week' or specific logic.
                // Let's default 'day' tasks to 'This Week' for now as they recur.
                categories.thisWeek.push(task);
                return;
            }

            // Compare dates
            // Reset comparison date to midnight
            const tDate = new Date(taskDate);
            tDate.setHours(0, 0, 0, 0);

            const diffTime = tDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays < 0 && !task.completed) {
                categories.overdue.push(task);
            } else if (diffDays === 0) {
                categories.today.push(task);
            } else if (diffDays === 1) {
                categories.tomorrow.push(task);
            } else if (diffDays > 1 && diffDays <= 7) {
                categories.thisWeek.push(task);
            } else {
                categories.later.push(task);
            }
        });
        return categories;
    };

    const categorizedTasks = getCategorizedTasks();



    return (
        <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 p-4 md:p-8 flex justify-center">
            <Card className="w-full max-w-4xl shadow-sm border-opacity-40 h-fit min-h-[600px] flex flex-col">
                {/* Header */}
                <CardHeader className="flex flex-row items-center justify-between border-b pb-6">
                    <div>
                        <CardTitle className="text-3xl font-extrabold tracking-tight">What To Do</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">Ready for your tasks, {user?.name}?</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <ModeToggle />
                        <Button variant="ghost" size="icon" onClick={onLogout}>
                            <LogOut className="h-5 w-5" />
                        </Button>
                    </div>
                </CardHeader>

                {/* content */}
                <CardContent className="flex-1 pt-6 space-y-8">

                    {/* Input Row */}
                    <div className="flex flex-col gap-4 bg-slate-100 dark:bg-zinc-900/50 p-6 rounded-xl border">
                        <div className="flex flex-col md:flex-row gap-3">
                            <div className="flex-1">
                                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Task Title</label>
                                <Input
                                    placeholder="What needs to be done?"
                                    className="bg-background border-none shadow-sm h-10"
                                    value={newTaskTitle}
                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && addTask()}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
                            <div className="flex items-center gap-3 w-full md:w-auto flex-wrap">
                                <div className="flex items-center gap-2">
                                    <Select value={scheduleType} onValueChange={setScheduleType}>
                                        <SelectTrigger className="w-[120px] bg-background border-none shadow-sm h-10">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="date">Date</SelectItem>
                                            <SelectItem value="day">Weekly</SelectItem>
                                        </SelectContent>
                                    </Select>

                                    {scheduleType === 'date' ? (
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button variant={"outline"} className={cn("w-[180px] justify-start text-left font-normal bg-background border-none shadow-sm h-10", !newTaskDate && "text-muted-foreground")}>
                                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                                    {newTaskDate ? format(newTaskDate, "MMM d, yyyy") : <span>Date</span>}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0">
                                                <Calendar mode="single" selected={newTaskDate} onSelect={(d) => d && setNewTaskDate(d)} initialFocus />
                                            </PopoverContent>
                                        </Popover>
                                    ) : (
                                        <Select value={newTaskDay} onValueChange={setNewTaskDay}>
                                            <SelectTrigger className="w-[180px] bg-background border-none shadow-sm h-10">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                                                    <SelectItem key={day} value={day}>{day}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                </div>

                            </div>

                            <Button onClick={addTask} className="bg-primary text-primary-foreground hover:bg-primary/90 w-full md:w-auto h-10 px-8">
                                <Plus className="h-4 w-4 mr-2" /> Add Task
                            </Button>
                        </div>
                    </div>

                    {/* Task List Categories */}
                    <div className="space-y-6">
                        {tasks.length === 0 && (
                            <div className="text-center py-10 text-muted-foreground">
                                No tasks found. Start by adding one above!
                            </div>
                        )}

                        <CategorySection title="Overdue" tasks={categorizedTasks.overdue} color="text-red-500" toggleTask={toggleTask} deleteTask={deleteTask} onEdit={setEditingTask} />
                        <CategorySection title="Today" tasks={categorizedTasks.today} color="text-green-600" toggleTask={toggleTask} deleteTask={deleteTask} onEdit={setEditingTask} />
                        <CategorySection title="Tomorrow" tasks={categorizedTasks.tomorrow} color="text-blue-600" toggleTask={toggleTask} deleteTask={deleteTask} onEdit={setEditingTask} />
                        <CategorySection title="This Week" tasks={categorizedTasks.thisWeek} color="text-purple-600" toggleTask={toggleTask} deleteTask={deleteTask} onEdit={setEditingTask} />
                        <CategorySection title="Later" tasks={categorizedTasks.later} color="text-gray-500" toggleTask={toggleTask} deleteTask={deleteTask} onEdit={setEditingTask} />
                    </div>

                </CardContent>
            </Card>

            {/* Edit Dialog */}
            {editingTask && (
                <EditTaskDialog
                    task={editingTask}
                    onClose={() => setEditingTask(null)}
                    onSave={updateTask}
                />
            )}
        </div>
    );
}

function CategorySection({ title, tasks, color, toggleTask, deleteTask, onEdit }) {
    if (tasks.length === 0) return null;
    return (
        <div className="space-y-2">
            <h3 className={cn("text-sm font-bold uppercase tracking-wider", color)}>{title}</h3>
            <div className="grid gap-2">
                {tasks.map(task => (
                    <div
                        key={task.id}
                        className={cn(
                            "flex items-center justify-between p-3 border rounded-lg bg-card hover:bg-accent/50 transition-all group shadow-sm",
                            task.priority && "border-red-500/50 bg-red-50/50 dark:bg-red-950/20"
                        )}
                    >
                        <div className="flex items-center gap-3 overflow-hidden">
                            <Button
                                variant="outline"
                                size="icon"
                                className={cn("h-5 w-5 rounded-full border-2", task.completed && "bg-primary border-primary text-primary-foreground")}
                                onClick={() => toggleTask(task.id, task.completed)}
                            >
                                {task.completed && <Check className="h-3 w-3" />}
                            </Button>
                            <div className="flex flex-col min-w-0">
                                <span className={cn("truncate font-medium flex items-center gap-2", task.completed && "line-through text-muted-foreground")}>
                                    {task.title}
                                    {task.priority && <span className="text-[10px] bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-200 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">Priority</span>}
                                </span>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    {task.tags && task.tags.length > 0 && (
                                        <span className="bg-secondary px-1.5 py-0.5 rounded text-secondary-foreground font-medium">
                                            {task.tags[0]}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1">
                                        {task.schedule_type === 'date' ? <CalendarIcon className="h-3 w-3" /> : '🔄'}
                                        {task.schedule_value}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => onEdit(task)}>
                                <span className="text-lg">✎</span>
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive"
                                onClick={() => deleteTask(task.id)}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function EditTaskDialog({ task, onClose, onSave }) {
    const [title, setTitle] = useState(task.title);
    const [isPriority, setIsPriority] = useState(task.priority || false);
    const [date, setDate] = useState(task.schedule_type === 'date' ? new Date(task.schedule_value) : new Date());

    const handleSave = () => {
        const updatedTask = {
            ...task,
            title,
            tags: task.tags, // Preserve existing tags or just empty? User said remove tag section. Let's preserve existing but not allow editing.
            priority: isPriority,
            schedule_value: task.schedule_type === 'date' ? format(date, 'yyyy-MM-dd') : task.schedule_value
        };
        onSave(updatedTask);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
            <Card className="w-full max-w-md shadow-lg" onClick={e => e.stopPropagation()}>
                <CardHeader>
                    <CardTitle>Edit Task</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <label className="text-sm font-medium">Title</label>
                        <Input value={title} onChange={e => setTitle(e.target.value)} />
                    </div>

                    {task.schedule_type === 'date' && (
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium">Date</label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date ? format(date, "MMM d, yyyy") : <span>Date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus />
                                </PopoverContent>
                            </Popover>
                        </div>
                    )}
                    <div className="flex items-center space-x-2 pt-2">
                        <input
                            type="checkbox"
                            id="edit-priority"
                            checked={isPriority}
                            onChange={(e) => setIsPriority(e.target.checked)}
                            className="accent-red-500 w-4 h-4 cursor-pointer"
                        />
                        <label htmlFor="edit-priority" className="text-sm font-medium cursor-pointer">
                            High Priority
                        </label>
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSave}>Save Changes</Button>
                </CardFooter>
            </Card>
        </div>
    )
}
