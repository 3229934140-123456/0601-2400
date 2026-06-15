const ScheduleWindow = (function() {
    let currentDate = new Date();
    let currentView = 'month';
    let selectedDate = null;
    let draggedSchedule = null;

    function render() {
        return `
            <div class="window active" id="scheduleWindow">
                <div class="window-header">
                    <div>
                        <div class="window-title">排班日历</div>
                        <div class="window-subtitle">拖拽排班、自动冲突检测、值班提醒</div>
                    </div>
                    <div class="window-actions">
                        <button class="btn btn-secondary" onclick="ScheduleWindow.sendAllReminders()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                                <polyline points="22,6 12,13 2,6"/>
                            </svg>
                            发送今日提醒
                        </button>
                        <button class="btn btn-secondary" onclick="ScheduleWindow.showReplacementModal()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                                <circle cx="8.5" cy="7" r="4"/>
                                <line x1="20" y1="8" x2="20" y2="14"/>
                                <line x1="23" y1="11" x2="17" y2="11"/>
                            </svg>
                            临时替换
                        </button>
                        <button class="btn btn-primary" onclick="ScheduleWindow.showAddScheduleModal()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"/>
                                <line x1="5" y1="12" x2="19" y2="12"/>
                            </svg>
                            快速排班
                        </button>
                    </div>
                </div>
                <div class="window-body">
                    <div class="calendar-container">
                        <div class="calendar-header">
                            <div class="calendar-nav">
                                <button onclick="ScheduleWindow.prevMonth()">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="15 18 9 12 15 6"/>
                                    </svg>
                                </button>
                                <div class="calendar-title" id="calendarTitle">2024年12月</div>
                                <button onclick="ScheduleWindow.nextMonth()">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="9 18 15 12 9 6"/>
                                    </svg>
                                </button>
                                <button class="btn btn-sm btn-secondary" onclick="ScheduleWindow.today()">今天</button>
                            </div>
                            <div class="calendar-view-toggle">
                                <button class="view-toggle-btn active" onclick="ScheduleWindow.switchView('month')">月视图</button>
                                <button class="view-toggle-btn" onclick="ScheduleWindow.switchView('week')">周视图</button>
                                <button class="view-toggle-btn" onclick="ScheduleWindow.switchView('day')">日视图</button>
                            </div>
                        </div>

                        <div style="display: flex; gap: 16px; flex: 1; min-height: 0;">
                            <div style="flex: 1; display: flex; flex-direction: column;">
                                <div class="calendar-grid" id="calendarGrid" style="flex: 1;">
                                </div>
                            </div>
                            <div style="width: 280px; display: flex; flex-direction: column; gap: 16px;">
                                <div class="card" style="padding: 16px;">
                                    <div style="font-weight: 600; margin-bottom: 12px;">💡 操作提示</div>
                                    <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.8;">
                                        • 点击日期查看当天排班详情<br>
                                        • 可拖拽排班调整日期<br>
                                        • 红色闪烁表示排班冲突<br>
                                        • 点击排班可编辑或删除
                                    </div>
                                </div>
                                <div class="card" style="padding: 16px;">
                                    <div style="font-weight: 600; margin-bottom: 12px;">岗位类型</div>
                                    <div style="display: flex; flex-direction: column; gap: 8px;">
                                        <div style="display: flex; align-items: center; gap: 8px;">
                                            <div style="width: 12px; height: 12px; background: #dbeafe; border-left: 3px solid #3b82f6;"></div>
                                            <span style="font-size: 13px;">讲解</span>
                                        </div>
                                        <div style="display: flex; align-items: center; gap: 8px;">
                                            <div style="width: 12px; height: 12px; background: #d1fae5; border-left: 3px solid #10b981;"></div>
                                            <span style="font-size: 13px;">检票</span>
                                        </div>
                                        <div style="display: flex; align-items: center; gap: 8px;">
                                            <div style="width: 12px; height: 12px; background: #fef3c7; border-left: 3px solid #f59e0b;"></div>
                                            <span style="font-size: 13px;">秩序维护</span>
                                        </div>
                                        <div style="display: flex; align-items: center; gap: 8px;">
                                            <div style="width: 12px; height: 12px; background: #e0e7ff; border-left: 3px solid #6366f1;"></div>
                                            <span style="font-size: 13px;">活动协助</span>
                                        </div>
                                    </div>
                                </div>
                                <div class="card" style="padding: 16px;">
                                    <div style="font-weight: 600; margin-bottom: 12px;">今日排班</div>
                                    <div id="todayScheduleList" style="max-height: 200px; overflow-y: auto;">
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function init() {
        currentDate = new Date();
        renderCalendar();
        renderTodaySchedule();
    }

    function renderCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        document.getElementById('calendarTitle').textContent = `${year}年${month + 1}月`;
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDay = firstDay.getDay();
        const daysInMonth = lastDay.getDate();
        
        const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        const today = new Date();
        const todayStr = formatDate(today);

        const schedules = AppData.getSchedules();
        const scheduleMap = {};
        schedules.forEach(s => {
            if (!scheduleMap[s.date]) {
                scheduleMap[s.date] = [];
            }
            scheduleMap[s.date].push(s);
        });

        const conflictMap = {};
        schedules.forEach(s => {
            const conflict = AppData.checkScheduleConflict(s.volunteerId, s.date, s.timeSlot);
            if (conflict && conflict.id !== s.id) {
                conflictMap[s.id] = true;
                conflictMap[conflict.id] = true;
            }
        });

        let html = '';
        
        weekDays.forEach(day => {
            html += `<div class="calendar-day-header">${day}</div>`;
        });

        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = startDay - 1; i >= 0; i--) {
            const day = prevMonthLastDay - i;
            const date = new Date(year, month - 1, day);
            const dateStr = formatDate(date);
            const daySchedules = scheduleMap[dateStr] || [];
            
            html += `
                <div class="calendar-day other-month" data-date="${dateStr}">
                    <div class="day-number">${day}</div>
                    <div class="day-shifts">
                        ${daySchedules.slice(0, 3).map(s => renderShiftItem(s, conflictMap[s.id])).join('')}
                        ${daySchedules.length > 3 ? `<div style="font-size: 11px; color: var(--text-muted);">+${daySchedules.length - 3} 更多</div>` : ''}
                    </div>
                </div>
            `;
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateStr = formatDate(date);
            const isToday = dateStr === todayStr;
            const daySchedules = scheduleMap[dateStr] || [];
            
            html += `
                <div class="calendar-day ${isToday ? 'today' : ''}" data-date="${dateStr}" 
                     ondragover="ScheduleWindow.handleDragOver(event)" 
                     ondrop="ScheduleWindow.handleDrop(event, '${dateStr}')"
                     onclick="ScheduleWindow.showDayDetail('${dateStr}')">
                    <div class="day-number">${day}</div>
                    <div class="day-shifts">
                        ${daySchedules.slice(0, 3).map(s => renderShiftItem(s, conflictMap[s.id])).join('')}
                        ${daySchedules.length > 3 ? `<div style="font-size: 11px; color: var(--text-muted);">+${daySchedules.length - 3} 更多</div>` : ''}
                    </div>
                </div>
            `;
        }

        const remainingDays = 42 - (startDay + daysInMonth);
        for (let day = 1; day <= remainingDays; day++) {
            const date = new Date(year, month + 1, day);
            const dateStr = formatDate(date);
            const daySchedules = scheduleMap[dateStr] || [];
            
            html += `
                <div class="calendar-day other-month" data-date="${dateStr}">
                    <div class="day-number">${day}</div>
                    <div class="day-shifts">
                        ${daySchedules.slice(0, 3).map(s => renderShiftItem(s, conflictMap[s.id])).join('')}
                        ${daySchedules.length > 3 ? `<div style="font-size: 11px; color: var(--text-muted);">+${daySchedules.length - 3} 更多</div>` : ''}
                    </div>
                </div>
            `;
        }

        document.getElementById('calendarGrid').innerHTML = html;
    }

    function renderShiftItem(schedule, hasConflict) {
        const volunteer = AppData.getVolunteerById(schedule.volunteerId);
        const name = volunteer ? volunteer.name : '未知';
        
        return `
            <div class="shift-item ${schedule.type} ${hasConflict ? 'conflict' : ''}" 
                 draggable="true"
                 data-schedule-id="${schedule.id}"
                 ondragstart="ScheduleWindow.handleDragStart(event, '${schedule.id}')"
                 onclick="event.stopPropagation(); ScheduleWindow.editSchedule('${schedule.id}')">
                ${hasConflict ? '⚠ ' : ''}${name} · ${schedule.timeSlot.split('-')[0]}
            </div>
        `;
    }

    function renderTodaySchedule() {
        const today = AppData.getCurrentDate();
        const todaySchedules = AppData.getSchedulesByDate(today);
        
        const container = document.getElementById('todayScheduleList');
        
        if (todaySchedules.length === 0) {
            container.innerHTML = '<div style="font-size: 12px; color: var(--text-muted); text-align: center; padding: 20px 0;">今日暂无排班</div>';
            return;
        }

        container.innerHTML = todaySchedules.map(s => {
            const volunteer = AppData.getVolunteerById(s.volunteerId);
            const position = AppData.getPositionById(s.positionId);
            const typeInfo = AppData.POSITION_TYPES[s.type] || {};
            
            return `
                <div style="padding: 10px 0; border-bottom: 1px solid var(--border-light); font-size: 13px;">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                        <div class="avatar avatar-sm" style="background: ${volunteer?.avatarColor || '#ccc'};">
                            ${volunteer?.name.charAt(0) || '?'}
                        </div>
                        <span style="font-weight: 500;">${volunteer?.name || '未知'}</span>
                    </div>
                    <div style="font-size: 12px; color: var(--text-muted); margin-left: 32px;">
                        ${typeInfo.name || s.type} · ${s.timeSlot}
                    </div>
                </div>
            `;
        }).join('');
    }

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function prevMonth() {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    }

    function nextMonth() {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    }

    function today() {
        currentDate = new Date();
        renderCalendar();
    }

    function switchView(view) {
        currentView = view;
        document.querySelectorAll('.view-toggle-btn').forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        
        App.showToast(`${view === 'month' ? '月' : view === 'week' ? '周' : '日'}视图切换成功`, 'info');
    }

    function handleDragStart(e, scheduleId) {
        draggedSchedule = scheduleId;
        e.dataTransfer.effectAllowed = 'move';
    }

    function handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
    }

    function handleDrop(e, newDate) {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        
        if (!draggedSchedule) return;
        
        const schedule = AppData.getScheduleById(draggedSchedule);
        if (!schedule) return;
        
        const oldDate = schedule.date;
        if (oldDate === newDate) return;
        
        const conflict = AppData.checkScheduleConflict(schedule.volunteerId, newDate, schedule.timeSlot);
        if (conflict) {
            App.showToast('⚠ 排班冲突！该志愿者此时间段已有安排', 'warning');
            draggedSchedule = null;
            renderCalendar();
            return;
        }
        
        AppData.updateSchedule(draggedSchedule, { date: newDate });
        AppData.addActivityLog('排班', `调整排班: ${AppData.getVolunteerById(schedule.volunteerId)?.name} 从 ${oldDate} 调整到 ${newDate}`);
        App.showToast('排班已调整', 'success');
        
        draggedSchedule = null;
        renderCalendar();
        renderTodaySchedule();
        App.updateWarningPanel();
        App.updateConflictBadge();
    }

    function showDayDetail(date) {
        selectedDate = date;
        const daySchedules = AppData.getSchedulesByDate(date);
        const positions = AppData.getPositions().filter(p => p.date === date && p.status === 'published');
        
        let schedulesHtml = '';
        if (daySchedules.length === 0) {
            schedulesHtml = '<div style="font-size: 13px; color: var(--text-muted); text-align: center; padding: 20px 0;">当日暂无排班</div>';
        } else {
            schedulesHtml = daySchedules.map(s => {
                const volunteer = AppData.getVolunteerById(s.volunteerId);
                const position = AppData.getPositionById(s.positionId);
                const typeInfo = AppData.POSITION_TYPES[s.type] || {};
                const conflict = AppData.checkScheduleConflict(s.volunteerId, date, s.timeSlot);
                
                return `
                    <div style="padding: 12px; background: var(--bg-tertiary); border-radius: 8px; margin-bottom: 8px; 
                         display: flex; align-items: center; justify-content: space-between;
                         ${conflict ? 'border: 1px solid var(--danger-color);' : ''}">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div class="avatar avatar-sm" style="background: ${volunteer?.avatarColor || '#ccc'};">
                                ${volunteer?.name.charAt(0) || '?'}
                            </div>
                            <div>
                                <div style="font-weight: 500; font-size: 13px;">
                                    ${volunteer?.name || '未知'}
                                    ${conflict ? '<span class="tag tag-danger" style="margin-left: 6px;">冲突</span>' : ''}
                                </div>
                                <div style="font-size: 12px; color: var(--text-muted);">
                                    ${typeInfo.name || s.type} · ${s.timeSlot}
                                </div>
                            </div>
                        </div>
                        <div style="display: flex; gap: 6px;">
                            <button class="btn btn-sm btn-secondary" onclick="ScheduleWindow.editSchedule('${s.id}')">编辑</button>
                            <button class="btn btn-sm btn-danger" onclick="ScheduleWindow.deleteSchedule('${s.id}')">删除</button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        let positionsHtml = '';
        if (positions.length > 0) {
            positionsHtml = `
                <div style="margin-top: 20px;">
                    <div style="font-weight: 600; margin-bottom: 12px;">当日岗位需求</div>
                    ${positions.map(p => {
                        const assigned = daySchedules.filter(s => s.positionId === p.id).length;
                        const shortage = p.requiredNumber - assigned;
                        return `
                            <div style="padding: 10px; background: var(--bg-tertiary); border-radius: 8px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
                                <div>
                                    <div style="font-weight: 500; font-size: 13px;">${p.name}</div>
                                    <div style="font-size: 12px; color: var(--text-muted);">${p.timeSlot} · 需要${p.requiredNumber}人，已安排${assigned}人</div>
                                </div>
                                ${shortage > 0 ? `
                                    <button class="btn btn-sm btn-primary" onclick="ScheduleWindow.quickAssign('${p.id}', '${date}')">
                                        安排 +${shortage}人
                                    </button>
                                ` : '<span class="tag tag-success">招满</span>'}
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }

        const content = `
            <div>
                <div style="font-size: 16px; font-weight: 600; margin-bottom: 16px;">
                    📅 ${date} 排班详情
                </div>
                <div style="margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-weight: 600;">排班列表 (${daySchedules.length})</span>
                    <button class="btn btn-sm btn-primary" onclick="ScheduleWindow.showAddScheduleModal('${date}')">+ 添加排班</button>
                </div>
                ${schedulesHtml}
                ${positionsHtml}
            </div>
        `;

        App.showModal(`${date} 排班详情`, content, [
            { text: '关闭', type: 'btn-secondary', onClick: App.closeModal }
        ], { large: true });
    }

    function showAddScheduleModal(defaultDate = '') {
        const date = defaultDate || AppData.getCurrentDate();
        const volunteers = AppData.getVolunteers().filter(v => v.status === 'active');
        const positions = AppData.getPositions().filter(p => p.status === 'published');

        const content = `
            <form id="addScheduleForm">
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">志愿者 <span class="required">*</span></label>
                        <select class="form-select" id="scheduleVolunteer">
                            ${volunteers.map(v => `<option value="${v.id}">${v.name} (${v.skills.join('、')})</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">岗位类型 <span class="required">*</span></label>
                        <select class="form-select" id="scheduleType" onchange="ScheduleWindow.updatePositionOptions()">
                            <option value="guide">讲解</option>
                            <option value="ticket">检票</option>
                            <option value="order">秩序维护</option>
                            <option value="activity">活动协助</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">日期 <span class="required">*</span></label>
                        <input type="date" class="form-input" id="scheduleDate" value="${date}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">时段 <span class="required">*</span></label>
                        <select class="form-select" id="scheduleTimeSlot">
                            <option value="09:00-12:00">上午 09:00-12:00</option>
                            <option value="14:00-17:00">下午 14:00-17:00</option>
                            <option value="09:00-17:00">全天 09:00-17:00</option>
                            <option value="18:00-21:00">晚间 18:00-21:00</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">关联岗位</label>
                    <select class="form-select" id="schedulePosition">
                        <option value="">不关联具体岗位</option>
                        ${positions.map(p => `<option value="${p.id}">${p.name} (${p.date} ${p.timeSlot})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">状态</label>
                    <select class="form-select" id="scheduleStatus">
                        <option value="pending">待确认</option>
                        <option value="confirmed">已确认</option>
                    </select>
                </div>
            </form>
        `;

        App.showModal('添加排班', content, [
            { text: '取消', type: 'btn-secondary', onClick: App.closeModal },
            { text: '保存', type: 'btn-primary', onClick: handleAddSchedule }
        ]);
    }

    function updatePositionOptions() {
        const type = document.getElementById('scheduleType').value;
        const date = document.getElementById('scheduleDate').value;
        const positions = AppData.getPositions().filter(p => p.status === 'published' && p.type === type);
        
        const select = document.getElementById('schedulePosition');
        select.innerHTML = '<option value="">不关联具体岗位</option>' + 
            positions.map(p => `<option value="${p.id}">${p.name} (${p.date} ${p.timeSlot})</option>`).join('');
    }

    function handleAddSchedule() {
        const volunteerId = document.getElementById('scheduleVolunteer').value;
        const type = document.getElementById('scheduleType').value;
        const date = document.getElementById('scheduleDate').value;
        const timeSlot = document.getElementById('scheduleTimeSlot').value;
        const positionId = document.getElementById('schedulePosition').value;
        const status = document.getElementById('scheduleStatus').value;

        if (!volunteerId || !date || !timeSlot) {
            App.showToast('请填写完整信息', 'error');
            return;
        }

        const conflict = AppData.checkScheduleConflict(volunteerId, date, timeSlot);
        if (conflict) {
            const volunteer = AppData.getVolunteerById(volunteerId);
            App.showToast(`⚠ 排班冲突！${volunteer?.name || '该志愿者'} ${date} ${timeSlot} 已有安排`, 'warning');
            return;
        }

        const schedule = {
            volunteerId,
            type,
            date,
            timeSlot,
            positionId: positionId || null,
            status,
            reminderSent: false
        };

        AppData.addSchedule(schedule);
        const volunteer = AppData.getVolunteerById(volunteerId);
        AppData.addActivityLog('排班', `添加排班: ${volunteer?.name || '未知'} - ${date} ${timeSlot}`);
        App.closeModal();
        App.showToast('排班添加成功', 'success');
        renderCalendar();
        renderTodaySchedule();
        App.updateWarningPanel();
        App.updateConflictBadge();
    }

    function editSchedule(id) {
        const schedule = AppData.getScheduleById(id);
        if (!schedule) return;

        const volunteer = AppData.getVolunteerById(schedule.volunteerId);
        const position = schedule.positionId ? AppData.getPositionById(schedule.positionId) : null;
        const volunteers = AppData.getVolunteers().filter(v => v.status === 'active');

        const content = `
            <form id="editScheduleForm">
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">志愿者</label>
                        <select class="form-select" id="editScheduleVolunteer">
                            ${volunteers.map(v => `<option value="${v.id}" ${v.id === schedule.volunteerId ? 'selected' : ''}>${v.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">岗位类型</label>
                        <select class="form-select" id="editScheduleType">
                            <option value="guide" ${schedule.type === 'guide' ? 'selected' : ''}>讲解</option>
                            <option value="ticket" ${schedule.type === 'ticket' ? 'selected' : ''}>检票</option>
                            <option value="order" ${schedule.type === 'order' ? 'selected' : ''}>秩序维护</option>
                            <option value="activity" ${schedule.type === 'activity' ? 'selected' : ''}>活动协助</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">日期</label>
                        <input type="date" class="form-input" id="editScheduleDate" value="${schedule.date}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">时段</label>
                        <select class="form-select" id="editScheduleTimeSlot">
                            <option value="09:00-12:00" ${schedule.timeSlot === '09:00-12:00' ? 'selected' : ''}>上午 09:00-12:00</option>
                            <option value="14:00-17:00" ${schedule.timeSlot === '14:00-17:00' ? 'selected' : ''}>下午 14:00-17:00</option>
                            <option value="09:00-17:00" ${schedule.timeSlot === '09:00-17:00' ? 'selected' : ''}>全天 09:00-17:00</option>
                            <option value="18:00-21:00" ${schedule.timeSlot === '18:00-21:00' ? 'selected' : ''}>晚间 18:00-21:00</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">状态</label>
                    <select class="form-select" id="editScheduleStatus">
                        <option value="pending" ${schedule.status === 'pending' ? 'selected' : ''}>待确认</option>
                        <option value="confirmed" ${schedule.status === 'confirmed' ? 'selected' : ''}>已确认</option>
                        <option value="cancelled" ${schedule.status === 'cancelled' ? 'selected' : ''}>已取消</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">提醒状态</label>
                    <div style="padding: 10px; background: var(--bg-tertiary); border-radius: 8px; font-size: 13px;">
                        ${schedule.reminderSent ? 
                            '<span class="tag tag-success">已发送提醒</span>' : 
                            '<span class="tag tag-warning">未发送提醒</span>'
                        }
                    </div>
                </div>
            </form>
        `;

        App.showModal('编辑排班', content, [
            { text: '取消', type: 'btn-secondary', onClick: App.closeModal },
            { text: '发送提醒', type: 'btn-secondary', onClick: () => sendReminder(id) },
            { text: '保存', type: 'btn-primary', onClick: () => handleEditSchedule(id) }
        ]);
    }

    function handleEditSchedule(id) {
        const volunteerId = document.getElementById('editScheduleVolunteer').value;
        const type = document.getElementById('editScheduleType').value;
        const date = document.getElementById('editScheduleDate').value;
        const timeSlot = document.getElementById('editScheduleTimeSlot').value;
        const status = document.getElementById('editScheduleStatus').value;

        const schedule = AppData.getScheduleById(id);
        if (schedule && (volunteerId !== schedule.volunteerId || date !== schedule.date || timeSlot !== schedule.timeSlot)) {
            const conflict = AppData.checkScheduleConflict(volunteerId, date, timeSlot);
            if (conflict && conflict.id !== id) {
                const volunteer = AppData.getVolunteerById(volunteerId);
                App.showToast(`⚠ 排班冲突！${volunteer?.name || '该志愿者'} ${date} ${timeSlot} 已有安排`, 'warning');
                return;
            }
        }

        AppData.updateSchedule(id, {
            volunteerId,
            type,
            date,
            timeSlot,
            status
        });

        AppData.addActivityLog('排班', `更新排班 #${id}`);
        App.closeModal();
        App.showToast('排班已更新', 'success');
        renderCalendar();
        renderTodaySchedule();
        App.updateWarningPanel();
        App.updateConflictBadge();
        
        if (selectedDate) {
            setTimeout(() => showDayDetail(selectedDate), 100);
        }
    }

    function deleteSchedule(id) {
        if (!confirm('确定要删除这个排班吗？')) return;
        
        const schedule = AppData.getScheduleById(id);
        const volunteer = schedule ? AppData.getVolunteerById(schedule.volunteerId) : null;
        
        AppData.deleteSchedule(id);
        AppData.addActivityLog('排班', `删除排班: ${volunteer?.name || '未知'} - ${schedule?.date}`);
        App.showToast('排班已删除', 'success');
        renderCalendar();
        renderTodaySchedule();
        App.updateWarningPanel();
        App.updateConflictBadge();
        
        if (selectedDate) {
            setTimeout(() => showDayDetail(selectedDate), 100);
        }
    }

    function sendReminder(scheduleId) {
        const schedule = AppData.getScheduleById(scheduleId);
        if (!schedule) return;

        AppData.updateSchedule(scheduleId, { reminderSent: true });
        const volunteer = AppData.getVolunteerById(schedule.volunteerId);
        AppData.addActivityLog('提醒', `发送值班提醒给 ${volunteer?.name || '未知志愿者'}`);
        App.showToast(`已向 ${volunteer?.name || '志愿者'} 发送值班提醒`, 'success');
    }

    function sendAllReminders() {
        const today = AppData.getCurrentDate();
        const todaySchedules = AppData.getSchedulesByDate(today).filter(s => !s.reminderSent);
        
        if (todaySchedules.length === 0) {
            App.showToast('今日排班提醒已全部发送', 'info');
            return;
        }

        todaySchedules.forEach(s => {
            AppData.updateSchedule(s.id, { reminderSent: true });
        });

        AppData.addActivityLog('提醒', `批量发送今日值班提醒，共 ${todaySchedules.length} 人`);
        App.showToast(`已向 ${todaySchedules.length} 位志愿者发送今日值班提醒`, 'success');
    }

    function showReplacementModal() {
        const today = AppData.getCurrentDate();
        const todaySchedules = AppData.getSchedulesByDate(today).filter(s => s.status !== 'cancelled');
        const volunteers = AppData.getVolunteers().filter(v => v.status === 'active');

        const content = `
            <form id="replacementForm">
                <div class="form-group">
                    <label class="form-label">原排班 <span class="required">*</span></label>
                    <select class="form-select" id="replaceOriginal">
                        ${todaySchedules.map(s => {
                            const v = AppData.getVolunteerById(s.volunteerId);
                            const typeInfo = AppData.POSITION_TYPES[s.type] || {};
                            return `<option value="${s.id}">${v?.name || '未知'} - ${typeInfo.name || s.type} ${s.timeSlot}</option>`;
                        }).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">替换志愿者 <span class="required">*</span></label>
                    <select class="form-select" id="replaceVolunteer">
                        ${volunteers.map(v => `<option value="${v.id}">${v.name} (${v.skills.join('、')})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">替换原因</label>
                    <textarea class="form-textarea" id="replaceReason" placeholder="请输入替换原因"></textarea>
                </div>
            </form>
        `;

        App.showModal('临时替班', content, [
            { text: '取消', type: 'btn-secondary', onClick: App.closeModal },
            { text: '确认替换', type: 'btn-primary', onClick: handleReplacement }
        ]);
    }

    function handleReplacement() {
        const originalId = document.getElementById('replaceOriginal').value;
        const newVolunteerId = document.getElementById('replaceVolunteer').value;
        const reason = document.getElementById('replaceReason').value;

        if (!originalId || !newVolunteerId) {
            App.showToast('请选择原排班和替换志愿者', 'error');
            return;
        }

        const original = AppData.getScheduleById(originalId);
        if (!original) return;

        const conflict = AppData.checkScheduleConflict(newVolunteerId, original.date, original.timeSlot);
        if (conflict && conflict.id !== originalId) {
            const volunteer = AppData.getVolunteerById(newVolunteerId);
            App.showToast(`⚠ ${volunteer?.name || '该志愿者'} 此时间段已有排班，无法替换`, 'warning');
            return;
        }

        const oldVolunteer = AppData.getVolunteerById(original.volunteerId);
        const newVolunteer = AppData.getVolunteerById(newVolunteerId);

        AppData.updateSchedule(originalId, { volunteerId: newVolunteerId });
        AppData.addActivityLog('替班', `${oldVolunteer?.name} 由 ${newVolunteer?.name} 替班 ${original.date} ${original.timeSlot} - ${reason || '临时替换'}`);
        App.closeModal();
        App.showToast('替班已登记', 'success');
        renderCalendar();
        renderTodaySchedule();
    }

    function focusPosition(positionId) {
        const position = AppData.getPositionById(positionId);
        if (position) {
            currentDate = new Date(position.date);
            renderCalendar();
            setTimeout(() => showDayDetail(position.date), 200);
        }
    }

    function quickAssign(positionId, date) {
        const position = AppData.getPositionById(positionId);
        if (!position) return;

        const qualifiedVolunteers = AppData.getVolunteers().filter(v => {
            if (v.status !== 'active') return false;
            const hasSkill = position.requiredSkills.some(s => v.skills.includes(s));
            const notScheduled = !AppData.checkScheduleConflict(v.id, date, position.timeSlot);
            return hasSkill && notScheduled;
        });

        const content = `
            <div>
                <div style="margin-bottom: 16px;">
                    <div style="font-weight: 600;">${position.name}</div>
                    <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">
                        ${date} ${position.timeSlot} · 需要${position.requiredNumber}人
                    </div>
                </div>
                <div style="font-weight: 600; margin-bottom: 12px;">符合条件的志愿者 (${qualifiedVolunteers.length})</div>
                <div style="max-height: 300px; overflow-y: auto;">
                    ${qualifiedVolunteers.length === 0 ? 
                        '<div style="font-size: 13px; color: var(--text-muted); text-align: center; padding: 20px;">暂无符合条件的志愿者</div>' :
                        qualifiedVolunteers.map(v => `
                            <div style="padding: 10px; background: var(--bg-tertiary); border-radius: 8px; margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between;">
                                <div style="display: flex; align-items: center; gap: 10px;">
                                    <div class="avatar avatar-sm" style="background: ${v.avatarColor};">${v.name.charAt(0)}</div>
                                    <div>
                                        <div style="font-weight: 500; font-size: 13px;">${v.name}</div>
                                        <div style="font-size: 11px; color: var(--text-muted);">${v.skills.join('、')} · 累计${v.totalHours}小时</div>
                                    </div>
                                </div>
                                <button class="btn btn-sm btn-primary" onclick="ScheduleWindow.assignVolunteer('${v.id}', '${positionId}', '${date}', '${position.timeSlot}', '${position.type}')">安排</button>
                            </div>
                        `).join('')
                    }
                </div>
            </div>
        `;

        App.showModal('快速安排', content, [
            { text: '关闭', type: 'btn-secondary', onClick: App.closeModal }
        ], { large: true });
    }

    function assignVolunteer(volunteerId, positionId, date, timeSlot, type) {
        const schedule = {
            volunteerId,
            positionId,
            date,
            timeSlot,
            type,
            status: 'pending',
            reminderSent: false
        };

        AppData.addSchedule(schedule);
        const volunteer = AppData.getVolunteerById(volunteerId);
        AppData.addActivityLog('排班', `快速安排: ${volunteer?.name} - ${date} ${timeSlot}`);
        App.showToast('安排成功', 'success');
        
        renderCalendar();
        renderTodaySchedule();
        App.updateWarningPanel();
        App.updateConflictBadge();
        
        App.closeModal();
        setTimeout(() => showDayDetail(date), 200);
    }

    return {
        render,
        init,
        prevMonth,
        nextMonth,
        today,
        switchView,
        showDayDetail,
        showAddScheduleModal,
        updatePositionOptions,
        editSchedule,
        deleteSchedule,
        sendReminder,
        sendAllReminders,
        showReplacementModal,
        handleDragStart,
        handleDragOver,
        handleDrop,
        focusPosition,
        quickAssign,
        assignVolunteer
    };
})();

App.registerWindow('schedule', ScheduleWindow);
