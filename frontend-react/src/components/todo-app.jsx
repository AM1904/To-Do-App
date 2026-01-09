import React, { useState, useEffect } from 'react';
import { LogOut, Plus, Calendar as CalendarIcon, Check, Trash2 } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";
import { API_BASE_URL } from "@/config";

export default function TodoApp({ user, onLogout }) {
    const [tasks, setTasks] = useState([]);
    const [filter, setFilter] = useState("all"); // 'all', 'today'
    const [date, setDate] = useState(); // For specific date filter

    // New Task State
    const [newTaskTitle, setNewTaskTitle] = useState("");
    const [scheduleType, setScheduleType] = useState("date"); // 'date' or 'day'
    const [newTaskDate, setNewTaskDate] = useState(new Date());
    const [newTaskDay, setNewTaskDay] = useState("Monday");

    // Load tasks
    const fetchTasks = async () => {
        let url = `${API_BASE_URL}/api/tasks`;
        if (filter === 'today') url = `${API_BASE_URL}/api/tasks/today`;
        else if (date) url = `${API_BASE_URL}/api/tasks/date/${format(date, 'yyyy-MM-dd')}`;

        const token = localStorage.getItem('token');
        try {
            const res = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTasks(data);
            } else if (res.status === 401) {
                onLogout();
            }
        } catch (err) {
            console.error(err);
        }
    };

    // Sync filter date to task date
    useEffect(() => {
        if (filter === 'today') {
            setNewTaskDate(new Date());
        } else if (filter === 'date' && date) {
            setNewTaskDate(date);
        }
    }, [filter, date]);

    // Sync task date to filter
    const handleInputDateChange = (d) => {
        if (d) {
            setNewTaskDate(d);
            setDate(d);
            setFilter('date');
        }
    };

    const handleTabChange = (val) => {
        setFilter(val);
        if (val === 'today') {
            const today = new Date();
            setDate(today);
            setNewTaskDate(today);
        } else {
            setDate(undefined);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [filter, date]);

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
                    scheduleValue
                })
            });

            if (res.ok) {
                setNewTaskTitle("");
                fetchTasks();
            }
        } catch (err) { console.error(err); }
    };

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

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 p-4 md:p-8 flex justify-center">
            <Card className="w-full max-w-4xl shadow-sm border-opacity-40 h-fit min-h-[600px] flex flex-col">
                {/* Header */}
                <CardHeader className="flex flex-row items-center justify-between border-b pb-6">
                    <div>
                        <CardTitle className="text-2xl font-bold tracking-tight">To-Do App</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">Welcome, {user?.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <ModeToggle />
                        <Button variant="ghost" size="icon" onClick={onLogout}>
                            <LogOut className="h-5 w-5" />
                        </Button>
                    </div>
                </CardHeader>

                {/* content */}
                <CardContent className="flex-1 pt-6 space-y-6">

                    {/* Filters */}
                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <Tabs defaultValue="all" className="w-[200px]" value={filter} onValueChange={handleTabChange}>
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="all">All</TabsTrigger>
                                <TabsTrigger value="today">Today</TabsTrigger>
                            </TabsList>
                        </Tabs>

                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Or pick date:</span>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-[180px] justify-start text-left font-normal",
                                            !date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="end">
                                    <Calendar
                                        mode="single"
                                        selected={date}
                                        onSelect={(d) => {
                                            if (d) {
                                                setDate(d);
                                                setNewTaskDate(d);
                                                setFilter('date');
                                            }
                                        }}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>

                    {/* Input Row */}
                    <div className="flex flex-col md:flex-row gap-3 items-end md:items-center bg-slate-100 dark:bg-zinc-900 p-4 rounded-lg">
                        <div className="grid gap-1.5 flex-1 w-full">
                            <Input
                                placeholder="Add a new task..."
                                className="bg-background"
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                            />
                        </div>

                        <Select value={scheduleType} onValueChange={setScheduleType}>
                            <SelectTrigger className="w-[110px] bg-background">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="date">Specific Date</SelectItem>
                                <SelectItem value="day">Weekly</SelectItem>
                            </SelectContent>
                        </Select>

                        {scheduleType === 'date' ? (
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant={"outline"} className={cn("w-[160px] justify-start text-left font-normal bg-background", !newTaskDate && "text-muted-foreground")}>
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {newTaskDate ? format(newTaskDate, "MMM d, yyyy") : <span>Date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar mode="single" selected={newTaskDate} onSelect={(d) => d && handleInputDateChange(d)} initialFocus />
                                </PopoverContent>
                            </Popover>
                        ) : (
                            <Select value={newTaskDay} onValueChange={setNewTaskDay}>
                                <SelectTrigger className="w-[160px] bg-background">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                                        <SelectItem key={day} value={day}>{day}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}

                        <Button onClick={addTask} className="bg-blue-600 hover:bg-blue-700 text-white w-full md:w-auto">
                            <Plus className="h-4 w-4 mr-2" /> Add
                        </Button>
                    </div>

                    {/* Task List */}
                    <div className="space-y-2">
                        {tasks.length === 0 && (
                            <div className="text-center py-10 text-muted-foreground">
                                No tasks found.
                            </div>
                        )}
                        {tasks.map(task => (
                            <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors group">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className={cn("h-6 w-6 rounded-full border-2", task.completed && "bg-primary border-primary text-primary-foreground")}
                                        onClick={() => toggleTask(task.id, task.completed)}
                                    >
                                        {task.completed && <Check className="h-3 w-3" />}
                                    </Button>
                                    <div className="flex flex-col min-w-0">
                                        <span className={cn("truncate font-medium", task.completed && "line-through text-muted-foreground")}>
                                            {task.title}
                                        </span>
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                            {task.schedule_type === 'date' ? <CalendarIcon className="h-3 w-3" /> : '🔄'}
                                            {task.schedule_value}
                                        </span>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => deleteTask(task.id)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>

                </CardContent>

                <CardFooter className="border-t pt-4 text-xs text-muted-foreground flex justify-between">
                    <span>Environment: {import.meta.env.VITE_APP_ENV || 'Local'}</span>
                    <span>Last Deployed: {new Date().toLocaleDateString()}</span>
                </CardFooter>
            </Card>
        </div>
    );
}
