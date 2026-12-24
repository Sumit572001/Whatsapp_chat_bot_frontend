import React, { useState, useEffect } from 'react';
import { 
  CalendarDays, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Image as ImageIcon, 
  Send, 
  Clock, 
  Users, 
  Save, 
  Check, 
  Plus, 
  X, 
  AlertCircle,
  ExternalLink,
  RefreshCw,
  PartyPopper,
  Flame,
  CheckCircle2,
  Edit3
} from 'lucide-react';
import { api } from '../../services/api';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Preset high-quality curated luxury festival images
const IMAGE_PRESETS = [
  { name: 'Diwali & Dev Deepawali Diyas', short: 'Diyas 🪔', url: 'https://images.unsplash.com/photo-1601446052518-f793d82a4a97?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Makar Sankranti Kites in Sky', short: 'Kites 🪁', url: 'https://images.unsplash.com/photo-1571849291280-89f81a772893?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Holi Colors Celebration', short: 'Holi 🎨', url: 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Christmas Tree & Warm Lights', short: 'Christmas 🎄', url: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=1200&q=80' },
  { name: 'New Year Fireworks & Sparklers', short: 'New Year 🎆', url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Ganesh Chaturthi Idol', short: 'Ganesha 🌺', url: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Eid Crescent & Grand Mosque', short: 'Eid 🌙', url: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1200&q=80' },
  { name: 'National Tricolour & Pride', short: 'Tricolour 🇮🇳', url: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Golden Temple Amritsar Gurpurab', short: 'Gurpurab ੴ', url: 'https://images.unsplash.com/photo-1787203651520-64588bf8b981?auto=format&fit=crop&w=1200&q=80' }
];

export default function FestivalCalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [festivals, setFestivals] = useState([]);
  const [stats, setStats] = useState({ totalFestivals: 0, scheduledCount: 0, sentCount: 0, audienceCount: 0 });
  const [loading, setLoading] = useState(false);
  
  // Selected festival for side drawer editor
  const [selectedFestival, setSelectedFestival] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editMessage, setEditMessage] = useState('');
  const [editCategory, setEditCategory] = useState('Cultural');

  // Action states
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastFeedback, setBroadcastFeedback] = useState(null);

  // New Festival modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFestName, setNewFestName] = useState('');
  const [newFestDate, setNewFestDate] = useState('');
  const [newFestCategory, setNewFestCategory] = useState('Cultural');
  const [newFestImage, setNewFestImage] = useState(IMAGE_PRESETS[0].url);
  const [newFestMessage, setNewFestMessage] = useState('');

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth(); // 0-indexed

  const loadFestivals = async () => {
    setLoading(true);
    try {
      const data = await api.getFestivals();
      if (data && data.festivals) {
        setFestivals(data.festivals);
        setStats(data.stats || { totalFestivals: 0, scheduledCount: 0, sentCount: 0, audienceCount: 0 });

        // Auto-select nearest upcoming festival so wishes template & card are immediately visible
        if (!selectedFestival && data.festivals.length > 0) {
          const today = new Date();
          const y = today.getFullYear();
          const m = String(today.getMonth() + 1).padStart(2, '0');
          const d = String(today.getDate()).padStart(2, '0');
          const nowStr = `${y}-${m}-${d}`;
          const nearest = data.festivals.find(f => f.date >= nowStr) || data.festivals[0];
          if (nearest) openEditor(nearest);
        } else if (selectedFestival) {
          const updated = data.festivals.find(f => f.id === selectedFestival.id);
          if (updated) openEditor(updated);
        }
      }
    } catch (err) {
      console.error('Failed to load festivals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFestivals();
  }, []);

  // Calendar Navigation
  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Open side drawer editor for a festival
  const openEditor = (festival) => {
    setSelectedFestival(festival);
    setEditName(festival.name);
    setEditDate(festival.date);
    setEditImageUrl(festival.image_url);
    setEditMessage(festival.greeting_message);
    setEditCategory(festival.category || 'Cultural');
    setSaveSuccess(false);
    setBroadcastFeedback(null);
  };

  const closeEditor = () => {
    setSelectedFestival(null);
    setSaveSuccess(false);
    setBroadcastFeedback(null);
  };

  // Save changes to database
  const handleSaveChanges = async () => {
    if (!selectedFestival) return;
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const updated = await api.updateFestival(selectedFestival.id, {
        name: editName,
        date: editDate,
        image_url: editImageUrl,
        greeting_message: editMessage,
        category: editCategory
      });

      setSelectedFestival(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
      await loadFestivals();
    } catch (err) {
      console.error('Error saving festival:', err);
      alert('Failed to save festival changes: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsSaving(false);
    }
  };

  // Generate 1-2 line AI Wish using Gemini
  const handleGenerateAiWish = async () => {
    if (!selectedFestival) return;
    setIsAiGenerating(true);
    try {
      const res = await api.generateAIWish(selectedFestival.id);
      if (res && res.wish) {
        setEditMessage(res.wish);
      }
    } catch (err) {
      console.error('Gemini AI wish generation error:', err);
      alert('AI Generation error: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Trigger Instant Manual Broadcast / Test
  const handleTriggerBroadcast = async (isTestOnly = false) => {
    if (!selectedFestival) return;
    setIsBroadcasting(true);
    setBroadcastFeedback(null);

    try {
      const testPhone = isTestOnly ? '919876543210' : null;
      const res = await api.triggerFestivalBroadcast(selectedFestival.id, testPhone);

      setBroadcastFeedback({
        type: 'success',
        message: isTestOnly
          ? '🚀 Test festival greeting dispatched to Simulator / WhatsApp console!'
          : `⚡ Successfully dispatched "${selectedFestival.name}" greeting to all ${res.count || stats.audienceCount} registered WhatsApp users!`
      });

      await loadFestivals();
    } catch (err) {
      console.error('Error broadcasting festival:', err);
      setBroadcastFeedback({
        type: 'error',
        message: 'Broadcast error: ' + (err.response?.data?.error || err.message)
      });
    } finally {
      setIsBroadcasting(false);
    }
  };

  // Create new custom festival
  const handleCreateNewFestival = async (e) => {
    e.preventDefault();
    if (!newFestName || !newFestDate || !newFestMessage) {
      alert('Please fill in Festival Name, Date, and Greeting Message.');
      return;
    }

    try {
      await api.createFestival({
        name: newFestName,
        date: newFestDate,
        category: newFestCategory,
        image_url: newFestImage,
        greeting_message: newFestMessage,
        scheduled_time: '00:00'
      });

      setShowAddModal(false);
      setNewFestName('');
      setNewFestDate('');
      setNewFestMessage('');
      await loadFestivals();
    } catch (err) {
      console.error('Error creating festival:', err);
      alert('Failed to create festival: ' + (err.response?.data?.error || err.message));
    }
  };

  // Generate AI wish for new festival modal
  const handleGenerateNewFestAiWish = async () => {
    if (!newFestName) {
      alert('Please enter Festival Name first.');
      return;
    }
    setIsAiGenerating(true);
    try {
      const res = await api.generateCustomAIWish(newFestName, newFestDate);
      if (res && res.wish) {
        setNewFestMessage(res.wish);
      }
    } catch (err) {
      console.error('AI wish generation error:', err);
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Helper for timezone-safe YYYY-MM-DD local format
  const formatDateLocal = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Calendar calculations
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

  // Create calendar cells array
  const calendarCells = [];

  // Previous month trailing days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    const prevDate = new Date(currentYear, currentMonth - 1, dayNum);
    const dateStr = formatDateLocal(prevDate);
    calendarCells.push({
      date: prevDate,
      dateStr,
      dayNum,
      isCurrentMonth: false,
      festivals: festivals.filter(f => f.date === dateStr)
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const curDate = new Date(currentYear, currentMonth, d);
    const dateStr = formatDateLocal(curDate);
    const todayStr = formatDateLocal(new Date());
    
    calendarCells.push({
      date: curDate,
      dateStr,
      dayNum: d,
      isCurrentMonth: true,
      isToday: todayStr === dateStr,
      festivals: festivals.filter(f => f.date === dateStr)
    });
  }

  // Next month leading days to complete full grid (multiple of 7)
  const remainingCells = 42 - calendarCells.length; // 6 rows of 7
  for (let i = 1; i <= (remainingCells >= 7 ? remainingCells - 7 : remainingCells); i++) {
    const nextDate = new Date(currentYear, currentMonth + 1, i);
    const dateStr = formatDateLocal(nextDate);
    calendarCells.push({
      date: nextDate,
      dateStr,
      dayNum: i,
      isCurrentMonth: false,
      festivals: festivals.filter(f => f.date === dateStr)
    });
  }

  // Filter festivals upcoming in the next 60 days for timeline
  const todayDateStr = formatDateLocal(new Date());
  const upcomingFestivals = festivals
    .filter(f => f.date >= todayDateStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6);

  // Message line count validator
  const messageLines = editMessage ? editMessage.split('\n').filter(l => l.trim().length > 0).length : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Banner / Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-stone-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shadow-xs">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <span>Festival Calendar & Automated AI Wishes</span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Auto 12:00 AM Midnight
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Interactive real calendar. Click any festival date to customize image, message & generate 1-2 line wishes with Gemini AI.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Festival</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Total Festivals Configured</span>
            <PartyPopper className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats.totalFestivals || festivals.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">Pre-configured 1 month+ in advance</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Scheduled for 12:00 AM</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-amber-600">
            {festivals.filter(f => f.status === 'Scheduled').length}
          </p>
          <p className="text-[11px] text-amber-700/80 mt-1">Auto-dispatches at midnight</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Wish Broadcast Sent</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700">
            {festivals.filter(f => f.status === 'Sent').length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Delivered to customers</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>WhatsApp Target Audience</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-700">{stats.audienceCount || 1}</p>
          <p className="text-[11px] text-slate-500 mt-1">All customers who ever messaged</p>
        </div>
      </div>

      {/* Main Grid: Calendar on Left / Center + Side Message Drawer on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calendar Main Box */}
        <div className={`p-6 rounded-2xl bg-white border border-stone-200 shadow-xs transition-all ${selectedFestival ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          {/* Calendar Header Controls */}
          <div className="flex items-center justify-between pb-4 border-b border-stone-200 mb-4">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-bold text-slate-900">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </h3>
              <button
                onClick={goToToday}
                className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                Today
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={prevMonth}
                aria-label="Previous Month"
                className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-slate-700 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextMonth}
                aria-label="Next Month"
                className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-slate-700 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {DAYS_OF_WEEK.map((day, idx) => (
              <div 
                key={day} 
                className={`text-[11px] font-bold py-1 uppercase tracking-wider ${idx === 0 || idx === 6 ? 'text-amber-700' : 'text-slate-500'}`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid Cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              const hasFestivals = cell.festivals && cell.festivals.length > 0;
              const isSelected = selectedFestival && cell.festivals.some(f => f.id === selectedFestival.id);

              return (
                <div
                  key={idx}
                  onClick={() => {
                    if (hasFestivals) {
                      openEditor(cell.festivals[0]);
                    }
                  }}
                  className={`min-h-[82px] sm:min-h-[92px] p-1.5 rounded-xl border flex flex-col justify-between transition-all select-none ${
                    !cell.isCurrentMonth
                      ? 'bg-stone-50/60 border-stone-100 text-slate-300'
                      : hasFestivals
                      ? 'bg-gradient-to-br from-amber-50/70 to-orange-50/50 border-amber-300 text-slate-900 shadow-xs cursor-pointer hover:border-amber-500 hover:scale-[1.02]'
                      : 'bg-white border-stone-200 text-slate-700 hover:bg-stone-50'
                  } ${
                    cell.isToday
                      ? 'ring-2 ring-emerald-600 font-bold'
                      : ''
                  } ${
                    isSelected
                      ? 'ring-2 ring-amber-600 border-amber-600 bg-amber-50'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold ${cell.isToday ? 'px-1.5 py-0.5 rounded-full bg-emerald-700 text-white text-[10px]' : ''}`}>
                      {cell.dayNum}
                    </span>
                    {hasFestivals && (
                      <span className="text-xs">
                        {cell.festivals[0].name.toLowerCase().includes('diwali') ? '🪔' :
                         cell.festivals[0].name.toLowerCase().includes('holi') ? '🎨' :
                         cell.festivals[0].name.toLowerCase().includes('christmas') ? '🎄' :
                         cell.festivals[0].name.toLowerCase().includes('new year') ? '🎉' :
                         cell.festivals[0].name.toLowerCase().includes('ganesh') ? '🌺' :
                         cell.festivals[0].name.toLowerCase().includes('eid') ? '🌙' :
                         cell.festivals[0].name.toLowerCase().includes('independ') || cell.festivals[0].name.toLowerCase().includes('republic') ? '🇮🇳' : '✨'}
                      </span>
                    )}
                  </div>

                  {/* Festival Badges on Date */}
                  <div className="space-y-1 mt-1">
                    {cell.festivals.map(fest => (
                      <div
                        key={fest.id}
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold truncate leading-tight flex items-center gap-1 ${
                          fest.status === 'Sent'
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : 'bg-amber-100 text-amber-950 border border-amber-300'
                        }`}
                        title={fest.name}
                      >
                        <span className="truncate">{fest.name}</span>
                      </div>
                    ))}
                  </div>

                  {/* Midnight auto-badge if scheduled */}
                  {hasFestivals && cell.festivals[0].status === 'Scheduled' && (
                    <div className="text-[9px] text-amber-700/90 font-mono mt-0.5 flex items-center gap-0.5 truncate">
                      <Clock className="w-2.5 h-2.5 shrink-0" />
                      <span>12:00 AM</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick Guidance */}
          <div className="mt-5 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-200 border border-amber-400"></span>
                <span>Scheduled Festival</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-200 border border-emerald-400"></span>
                <span>Already Sent</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full ring-2 ring-emerald-600 bg-white"></span>
                <span>Today</span>
              </span>
            </div>
            <span className="italic text-[11px] text-slate-400">Click any festival date to open side message editor</span>
          </div>
        </div>

        {/* Side Message Drawer / Editor (As requested: "side main ne wo message open hona chahiye") */}
        {selectedFestival ? (
          <div className="lg:col-span-5 p-5 rounded-2xl bg-white border-2 border-amber-300 shadow-md space-y-4 animate-in slide-in-from-right-4">
            {/* Drawer Header */}
            <div className="flex items-start justify-between pb-3 border-b border-stone-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    {selectedFestival.category || 'Festival'}
                  </span>
                  <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-600" />
                    <span>Auto 12:00 AM on {selectedFestival.date}</span>
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  {editName}
                </h3>
              </div>

              <button
                onClick={closeEditor}
                className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-slate-500 transition-colors"
                title="Close editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Success alert */}
            {saveSuccess && (
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Festival greeting & image saved successfully!</span>
              </div>
            )}

            {/* Broadcast Feedback */}
            {broadcastFeedback && (
              <div className={`p-2.5 rounded-xl text-xs font-medium border flex items-center gap-2 animate-in fade-in ${
                broadcastFeedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  : 'bg-rose-50 text-rose-800 border-rose-300'
              }`}>
                {broadcastFeedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                <span>{broadcastFeedback.message}</span>
              </div>
            )}

            {/* Visual Image Preview & Card */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5 flex items-center justify-between">
                <span>Festival Card Preview (Sent on WhatsApp)</span>
                <span className="text-[10px] text-slate-500 font-normal">Real photo + Nyati Wish</span>
              </label>

              <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-900 relative shadow-inner">
                {editImageUrl ? (
                  <img
                    src={editImageUrl}
                    alt={editName}
                    className="w-full h-44 object-cover object-center"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80';
                    }}
                  />
                ) : (
                  <div className="w-full h-44 bg-stone-100 flex items-center justify-center text-slate-400">
                    <ImageIcon className="w-8 h-8" />
                  </div>
                )}
                
                {/* Simulated WhatsApp Overlay */}
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 via-black/50 to-transparent text-white">
                  <p className="text-[11px] font-semibold leading-relaxed line-clamp-2">
                    {editMessage || 'Warm greetings from Nyati Group...'}
                  </p>
                  <p className="text-[9px] text-amber-300 font-medium mt-0.5">~ Official Wish from Nyati Group</p>
                </div>
              </div>
              <div className="mt-1.5 w-full py-2 px-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold text-center shadow-2xs">
                💬 Chat With Us
              </div>
            </div>

            {/* Image URL & Preset Selection */}
            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-slate-700 block">
                Festival Image URL (Manual or Preset Picker)
              </label>
              <input
                type="text"
                value={editImageUrl}
                onChange={(e) => setEditImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono text-[11px] focus:border-emerald-600"
              />

              {/* Quick Preset Selector */}
              <div>
                <span className="text-[10px] text-slate-500 block mb-1">Authentic Festival Presets (Click to Apply):</span>
                <div className="flex flex-wrap gap-1">
                  {IMAGE_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setEditImageUrl(p.url)}
                      className={`text-[10px] px-2 py-0.5 rounded-md border transition-colors ${
                        editImageUrl === p.url
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold'
                          : 'bg-stone-100 text-slate-700 border-stone-200 hover:bg-stone-200'
                      }`}
                      title={p.name}
                    >
                      {p.short || p.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Festival Date Editor */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Festival Date</label>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono text-xs focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 text-xs focus:border-emerald-600"
                >
                  <option value="Cultural">Cultural</option>
                  <option value="Religious">Religious</option>
                  <option value="National">National</option>
                  <option value="Regional">Regional</option>
                </select>
              </div>
            </div>

            {/* 1-2 Line Greeting Message with Gemini AI Regeneration */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <span>Greeting Wish from "Nyati Group"</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                    messageLines <= 2 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {messageLines} {messageLines === 1 ? 'Line' : 'Lines'} (Max 2)
                  </span>
                </label>

                {/* Gemini AI Regenerate Button */}
                <button
                  type="button"
                  onClick={handleGenerateAiWish}
                  disabled={isAiGenerating}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-semibold transition-colors disabled:opacity-50"
                  title="Generate a 1-2 line heartfelt wish using Google Gemini"
                >
                  <Sparkles className={`w-3 h-3 text-blue-600 ${isAiGenerating ? 'animate-spin' : ''}`} />
                  <span>{isAiGenerating ? 'Generating...' : 'Gemini AI Wish'}</span>
                </button>
              </div>

              <textarea
                rows={3}
                value={editMessage}
                onChange={(e) => setEditMessage(e.target.value)}
                placeholder="Nyati Group wishes you and your family..."
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 text-xs focus:border-emerald-600 leading-relaxed resize-none"
              />
              <p className="text-[10px] text-slate-400 italic">
                * Note: As specified, greetings must be strictly 1-2 lines wishing the client/customer on behalf of Nyati Group.
              </p>
            </div>

            {/* Audience Notification Box */}
            <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                <Users className="w-3.5 h-3.5" />
                <span>Target Audience: All WhatsApp Users ({stats.audienceCount || 1} Registered)</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-normal">
                Scheduled to auto-dispatch at <strong>12:00 AM Midnight</strong> on <strong>{editDate}</strong> to everyone who ever contacted the Nyati WhatsApp bot.
              </p>
            </div>

            {/* Action Buttons: Save, Test, and Instant Dispatch */}
            <div className="pt-2 border-t border-stone-200 space-y-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveChanges}
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition-colors disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving Changes...' : 'Save Changes'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTriggerBroadcast(true)}
                  disabled={isBroadcasting}
                  className="flex items-center gap-1 px-3 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-semibold transition-colors disabled:opacity-50"
                  title="Send a sample to the simulator to verify formatting"
                >
                  <Send className="w-3.5 h-3.5 text-blue-600" />
                  <span>Test in Simulator</span>
                </button>
              </div>

              {/* Instant Manual Broadcast to All Customers */}
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Are you sure you want to trigger live broadcast of "${editName}" right now to all registered WhatsApp contacts?`)) {
                    handleTriggerBroadcast(false);
                  }
                }}
                disabled={isBroadcasting}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>{isBroadcasting ? 'Dispatched to Users...' : 'Send Live Broadcast Now (Manual Trigger)'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Empty State when no festival is selected */
          <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-stone-200 shadow-xs text-center flex flex-col items-center justify-center min-h-[380px] space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Click Any Festival Date</h4>
              <p className="text-xs text-slate-500 max-w-xs mt-1">
                Select any highlighted festival date on the calendar to open the message editor, preview the photo card, and generate AI wishes.
              </p>
            </div>

            {/* Quick list of upcoming festivals */}
            <div className="w-full text-left pt-4 border-t border-stone-200 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Upcoming Festivals:
              </span>
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                {upcomingFestivals.map(f => (
                  <div
                    key={f.id}
                    onClick={() => openEditor(f)}
                    className="p-2.5 rounded-xl border border-stone-200 hover:border-amber-400 hover:bg-amber-50/50 cursor-pointer transition-all flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold text-slate-900 truncate">{f.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">📅 {f.date} • 12:00 AM</p>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-slate-600 border border-stone-200 shrink-0">
                      Edit Wish →
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add New Custom Festival Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <PartyPopper className="w-5 h-5 text-emerald-600" />
                <span>Add Custom Festival / Holiday</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewFestival} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Festival / Occasion Name</label>
                <input
                  type="text"
                  required
                  value={newFestName}
                  onChange={(e) => setNewFestName(e.target.value)}
                  placeholder="e.g. Mahashivratri / Chhath Puja / Company Anniversary"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={newFestDate}
                    onChange={(e) => setNewFestDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Category</label>
                  <select
                    value={newFestCategory}
                    onChange={(e) => setNewFestCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900"
                  >
                    <option value="Cultural">Cultural</option>
                    <option value="Religious">Religious</option>
                    <option value="National">National</option>
                    <option value="Corporate">Corporate</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Image URL</label>
                <input
                  type="text"
                  required
                  value={newFestImage}
                  onChange={(e) => setNewFestImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 font-mono text-[11px]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Official Greeting Message (1-2 Lines)</label>
                  <button
                    type="button"
                    onClick={handleGenerateNewFestAiWish}
                    disabled={isAiGenerating}
                    className="flex items-center gap-1 text-[11px] text-blue-700 hover:text-blue-800 font-semibold"
                  >
                    <Sparkles className="w-3 h-3 text-blue-600" />
                    <span>Generate with Gemini</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  required
                  value={newFestMessage}
                  onChange={(e) => setNewFestMessage(e.target.value)}
                  placeholder="Nyati Group wishes you and your family..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-slate-900 resize-none"
                />
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold shadow-xs"
                >
                  Add to Calendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
