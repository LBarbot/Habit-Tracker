// Habit Tracker JavaScript with Enhanced Features
class HabitTracker {
    constructor() {
        this.habits = this.loadHabits();
        this.currentDate = new Date();
        this.perfectDays = this.loadPerfectDays();
        this.dailyStats = this.loadDailyStats();
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderHabits();
        this.renderCalendar();
        this.updateStats();
        this.renderChart();
    }

    bindEvents() {
        // Form submission
        document.getElementById('habit-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addHabit();
        });

        // Developer buttons
        document.getElementById('next-day-btn').addEventListener('click', () => {
            this.goToNextDay();
        });

        document.getElementById('reset-data-btn').addEventListener('click', () => {
            this.resetAllData();
        });

        // Close emoji picker when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.habit-emoji') && !e.target.closest('.emoji-picker')) {
                this.closeAllEmojiPickers();
            }
        });
    }

    addHabit() {
        const input = document.getElementById('habit-input');
        const habitName = input.value.trim();

        if (!habitName) return;

        // Check if habit already exists
        if (this.habits.some(habit => habit.name.toLowerCase() === habitName.toLowerCase())) {
            alert('This habit already exists!');
            return;
        }

        const newHabit = {
            id: Date.now().toString(),
            name: habitName,
            emoji: '🎯', // Default emoji
            completedDates: [],
            createdAt: new Date().toISOString(),
            streak: 0
        };

        this.habits.push(newHabit);
        this.saveHabits();
        this.renderHabits();
        this.updateStats();
        this.renderCalendar();
        this.renderChart();
        
        input.value = '';
        input.focus();
    }

    removeHabit(habitId) {
        if (confirm('Are you sure you want to delete this habit?')) {
            this.habits = this.habits.filter(habit => habit.id !== habitId);
            this.saveHabits();
            this.renderHabits();
            this.updateStats();
            this.renderCalendar();
            this.renderChart();
        }
    }

    toggleHabit(habitId) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;

        const today = this.getDateString(this.currentDate);
        const isCompleted = habit.completedDates.includes(today);

        if (isCompleted) {
            habit.completedDates = habit.completedDates.filter(date => date !== today);
        } else {
            habit.completedDates.push(today);
        }

        // Update streak immediately after modifying completedDates
        this.updateStreak(habit);
        
        this.saveHabits();
        this.renderHabits();
        this.updateStats();
        this.renderCalendar();
        this.renderChart();

        // Check for perfect day and show confetti
        this.checkPerfectDay();
    }

    updateStreak(habit) {
        let streak = 1;
        let checkDate = new Date(this.currentDate);
        checkDate.setHours(0, 0, 0, 0);

        // Count consecutive days backwards from current date
        while (true) {
            const dateString = this.getDateString(checkDate);
            
            if (habit.completedDates.includes(dateString)) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        habit.streak = streak;
    }

    checkPerfectDay() {
        const today = this.getDateString(this.currentDate);
        const completedToday = this.habits.filter(habit => 
            habit.completedDates.includes(today)
        ).length;
        const totalHabits = this.habits.length;

        if (totalHabits > 0 && completedToday === totalHabits) {
            this.showConfetti();
            this.updatePerfectDay(today);
        }
    }

    updatePerfectDay(date) {
        if (!this.perfectDays.includes(date)) {
            this.perfectDays.push(date);
            this.savePerfectDays();
        }
    }

    showConfetti() {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        
        // Create confetti pieces that explode from center
        for (let i = 0; i < 50; i++) {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            
            // Start from center of screen
            piece.style.left = '50%';
            piece.style.top = '50%';
            piece.style.transform = 'translate(-50%, -50%)';
            
            // Random explosion direction and distance
            const angle = (Math.PI * 2 * i) / 50; // Distribute evenly in circle
            const velocity = 200 + Math.random() * 300; // Random explosion force
            const vx = Math.cos(angle) * velocity;
            const vy = Math.sin(angle) * velocity;
            
            // Apply explosion animation
            piece.style.animation = `confetti-explosion ${2 + Math.random() * 2}s ease-out forwards`;
            piece.style.setProperty('--vx', vx + 'px');
            piece.style.setProperty('--vy', vy + 'px');
            
            confetti.appendChild(piece);
        }

        document.body.appendChild(confetti);

        // Remove confetti after animation
        setTimeout(() => {
            if (document.body.contains(confetti)) {
                document.body.removeChild(confetti);
            }
        }, 4000);
    }

    updateEmoji(habitId, emoji) {
        const habit = this.habits.find(h => h.id === habitId);
        if (habit) {
            habit.emoji = emoji;
            this.saveHabits();
            this.renderHabits();
        }
        this.closeAllEmojiPickers();
    }

    showEmojiPicker(habitId) {
        this.closeAllEmojiPickers();
        
        const emojiButton = document.querySelector(`[data-habit-id="${habitId}"]`);
        if (!emojiButton) {
            console.error('Emoji button not found for habit:', habitId);
            return;
        }
        
        const emojiPicker = document.createElement('div');
        emojiPicker.className = 'emoji-picker show';
        
        const emojis = ['🎯', '💪', '📚', '🏃', '💧', '🧘', '🍎', '😴', '🎵', '✍️', '🎨', '🌱', '🔥', '⭐', '💎', '🚀'];
        
        emojis.forEach(emoji => {
            const option = document.createElement('div');
            option.className = 'emoji-option';
            option.textContent = emoji;
            option.onclick = () => this.updateEmoji(habitId, emoji);
            emojiPicker.appendChild(option);
        });

        emojiButton.parentNode.appendChild(emojiPicker);
    }

    closeAllEmojiPickers() {
        document.querySelectorAll('.emoji-picker').forEach(picker => {
            picker.remove();
        });
    }

    renderHabits() {
        const habitsList = document.getElementById('habits-list');
        const emptyState = document.getElementById('empty-state');

        if (this.habits.length === 0) {
            habitsList.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        habitsList.style.display = 'block';
        emptyState.style.display = 'none';

        habitsList.innerHTML = this.habits.map(habit => {
            const today = this.getDateString(this.currentDate);
            const isCompleted = habit.completedDates.includes(today);
            
            return `
                <div class="habit-item">
                    <input 
                        type="checkbox" 
                        class="habit-checkbox" 
                        ${isCompleted ? 'checked' : ''}
                        onchange="habitTracker.toggleHabit('${habit.id}')"
                    >
                    <span 
                        class="habit-emoji" 
                        data-habit-id="${habit.id}"
                        onclick="habitTracker.showEmojiPicker('${habit.id}')"
                        title="Click to change emoji"
                    >${habit.emoji}</span>
                    <span class="habit-name">${this.escapeHtml(habit.name)}</span>
                    <span class="habit-streak">${habit.streak} day${habit.streak !== 1 ? 's' : ''}</span>
                    <button 
                        class="habit-delete" 
                        onclick="habitTracker.removeHabit('${habit.id}')"
                        title="Delete habit"
                    >
                        🗑️
                    </button>
                </div>
            `;
        }).join('');
    }

    renderCalendar() {
        const calendar = document.getElementById('calendar');
        const today = new Date(this.currentDate);
        const startOfWeek = this.getStartOfWeek(today);
        
        const days = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + i);
            days.push(date);
        }

        calendar.innerHTML = days.map(date => {
            const dateString = this.getDateString(date);
            const isToday = this.isSameDay(date, today);
            const completedHabits = this.habits.filter(habit => 
                habit.completedDates.includes(dateString)
            ).length;
            const totalHabits = this.habits.length;
            
            let dayClass = 'calendar-day';
            if (isToday) dayClass += ' today';
            else if (completedHabits === totalHabits && totalHabits > 0) dayClass += ' completed';
            else if (completedHabits > 0) dayClass += ' partial';

            return `
                <div class="${dayClass}" title="${this.getDateString(date)} - ${completedHabits}/${totalHabits} habits completed">
                    <div>${date.getDate()}</div>
                    <div style="font-size: 0.6rem; margin-top: 2px;">${date.toLocaleDateString('en', { weekday: 'short' })}</div>
                </div>
            `;
        }).join('');
    }

    renderChart() {
        const canvas = document.getElementById('progress-chart');
        const ctx = canvas.getContext('2d');
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Get last 30 days of data
        const data = this.getChartData();
        if (data.length === 0) return;

        const padding = 40;
        const chartWidth = canvas.width - 2 * padding;
        const chartHeight = canvas.height - 2 * padding;
        
        // Draw axes
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, canvas.height - padding);
        ctx.lineTo(canvas.width - padding, canvas.height - padding);
        ctx.stroke();

        // Draw data points and lines
        ctx.strokeStyle = '#667eea';
        ctx.fillStyle = '#667eea';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        data.forEach((point, index) => {
            const x = padding + (index / (data.length - 1)) * chartWidth;
            const y = canvas.height - padding - (point.value / Math.max(...data.map(d => d.value))) * chartHeight;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        // Draw data points
        data.forEach((point, index) => {
            const x = padding + (index / (data.length - 1)) * chartWidth;
            const y = canvas.height - padding - (point.value / Math.max(...data.map(d => d.value))) * chartHeight;
            
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });

        // Draw labels
        ctx.fillStyle = '#718096';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        
        // Y-axis labels
        const maxValue = Math.max(...data.map(d => d.value));
        for (let i = 0; i <= 5; i++) {
            const value = Math.round((maxValue * i) / 5);
            const y = canvas.height - padding - (i / 5) * chartHeight;
            ctx.fillText(value.toString(), padding - 10, y + 4);
        }
    }

    getChartData() {
        const data = [];
        const currentDate = new Date(this.currentDate);
        
        for (let i = 29; i >= 0; i--) {
            const date = new Date(currentDate);
            date.setDate(currentDate.getDate() - i);
            const dateString = this.getDateString(date);
            
            const completedHabits = this.habits.filter(habit => 
                habit.completedDates.includes(dateString)
            ).length;
            
            data.push({
                date: dateString,
                value: completedHabits
            });
        }
        
        return data;
    }

    updateStats() {
        const totalHabits = this.habits.length;
        const today = this.getDateString(this.currentDate);
        const completedToday = this.habits.filter(habit => 
            habit.completedDates.includes(today)
        ).length;

        // Calculate perfect days streak
        const perfectDaysCount = this.perfectDays.length;

        document.getElementById('total-habits').textContent = `${totalHabits} habit${totalHabits !== 1 ? 's' : ''}`;
        document.getElementById('completed-today').textContent = `${completedToday} completed today`;
        document.getElementById('perfect-streak').textContent = `${perfectDaysCount} perfect days`;
    }

    goToNextDay() {
        // Increment the current date by one day
        this.currentDate.setDate(this.currentDate.getDate() + 1);
        
        // Re-render everything to reflect the new date
        this.renderHabits();
        this.renderCalendar();
        this.updateStats();
        this.renderChart();
        
        // Show a notification
        alert(`Advanced to ${this.currentDate.toLocaleDateString()}!`);
    }

    resetAllData() {
        if (confirm('Are you sure you want to reset ALL data? This cannot be undone!')) {
            localStorage.removeItem('habitTracker');
            localStorage.removeItem('habitTrackerPerfectDays');
            localStorage.removeItem('habitTrackerDailyStats');
            location.reload();
        }
    }

    getDateString(date) {
        return date.toISOString().split('T')[0];
    }

    isSameDay(date1, date2) {
        return date1.getDate() === date2.getDate() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getFullYear() === date2.getFullYear();
    }

    getStartOfWeek(date) {
        const startOfWeek = new Date(date);
        const day = startOfWeek.getDay();
        const diff = startOfWeek.getDate() - day;
        startOfWeek.setDate(diff);
        startOfWeek.setHours(0, 0, 0, 0);
        return startOfWeek;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveHabits() {
        localStorage.setItem('habitTracker', JSON.stringify(this.habits));
    }

    loadHabits() {
        const saved = localStorage.getItem('habitTracker');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Error loading habits:', e);
                return [];
            }
        }
        return [];
    }

    savePerfectDays() {
        localStorage.setItem('habitTrackerPerfectDays', JSON.stringify(this.perfectDays));
    }

    loadPerfectDays() {
        const saved = localStorage.getItem('habitTrackerPerfectDays');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Error loading perfect days:', e);
                return [];
            }
        }
        return [];
    }

    loadDailyStats() {
        const saved = localStorage.getItem('habitTrackerDailyStats');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Error loading daily stats:', e);
                return {};
            }
        }
        return {};
    }
}

// Initialize the habit tracker when the page loads
let habitTracker;
document.addEventListener('DOMContentLoaded', () => {
    habitTracker = new HabitTracker();
});

// Add some sample data for first-time users
if (!localStorage.getItem('habitTracker')) {
    const sampleHabits = [
        {
            id: '1',
            name: 'Drink 8 glasses of water',
            emoji: '💧',
            completedDates: [],
            createdAt: new Date().toISOString(),
            streak: 0
        },
        {
            id: '2',
            name: 'Read for 30 minutes',
            emoji: '📚',
            completedDates: [],
            createdAt: new Date().toISOString(),
            streak: 0
        }
    ];
    localStorage.setItem('habitTracker', JSON.stringify(sampleHabits));
}