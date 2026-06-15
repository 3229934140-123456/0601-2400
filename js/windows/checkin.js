const CheckinWindow = (function() {
    let selectedDate = AppData.getCurrentDate();
    let statusFilter = 'all';

    function render() {
        return `
            <div class="window active" id="checkinWindow">
                <div class="window-header">
                    <div>
                        <div class="window-title">签到管理</div>
                        <div class="window-subtitle">现场签到签退、时长统计、异常处理</div>
                    </div>
                    <div class="window-actions">
                        <button class="btn btn-secondary" onclick="CheckinWindow.exportCheckin()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="7 10 12 15 17 10"/>
                                <line x1="12" y1="15" x2="12" y2="3"/>
                            </svg>
                            导出签到表
                        </button>
                    </div>
                </div>
                <div class="window-body">
                    <div class="card-grid" style="margin-bottom: 20px;">
                        ${renderStatCards()}
                    </div>

                    <div class="toolbar">
                        <div class="toolbar-left">
                            <input type="date" class="form-input" style="width: auto;" id="checkinDate" value="${selectedDate}" onchange="CheckinWindow.changeDate(this.value)">
                            <select class="filter-select" id="statusFilter" onchange="CheckinWindow.handleStatusFilter(this.value)">
                                <option value="all">全部状态</option>
                                <option value="on-time">准时</option>
                                <option value="late">迟到</option>
                                <option value="absent">缺勤</option>
                                <option value="leave">早退</option>
                            </select>
                        </div>
                        <div class="toolbar-right">
                            <span style="font-size: 13px; color: var(--text-secondary);" id="checkinCount">共 0 条记录</span>
                        </div>
                    </div>

                    <table class="data-table" id="checkinTable">
                        <thead>
                            <tr>
                                <th>志愿者</th>
                                <th>岗位类型</th>
                                <th>排班时段</th>
                                <th>签到时间</th>
                                <th>签退时间</th>
                                <th>服务时长</th>
                                <th>状态</th>
                                <th style="width: 200px;">操作</th>
                            </tr>
                        </thead>
                        <tbody id="checkinTableBody">
                        </tbody>
                    </table>

                    <div style="margin-top: 24px;">
                        <div style="font-size: 16px; font-weight: 600; margin-bottom: 16px;">活动动态</div>
                        <div class="card">
                            <div class="activity-log" id="activityLogList">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderStatCards() {
        const todayCheckins = AppData.getCheckinsByDate(selectedDate);
        const onTime = todayCheckins.filter(c => c.status === 'on-time').length;
        const late = todayCheckins.filter(c => c.status === 'late').length;
        const absent = todayCheckins.filter(c => c.status === 'absent').length;
        const totalHours = todayCheckins.reduce((sum, c) => sum + (c.hours || 0), 0);

        const cards = [
            { label: '今日排班', value: todayCheckins.length, color: '#3b82f6', icon: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
            { label: '准时签到', value: onTime, color: '#10b981', icon: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>' },
            { label: '迟到', value: late, color: '#f59e0b', icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' },
            { label: '累计时长', value: totalHours.toFixed(1) + 'h', color: '#8b5cf6', icon: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>' }
        ];

        return cards.map(card => `
            <div class="stat-card">
                <div class="stat-icon" style="background: ${card.color};">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${card.icon}
                    </svg>
                </div>
                <div class="stat-info">
                    <div class="stat-value">${card.value}</div>
                    <div class="stat-label">${card.label}</div>
                </div>
            </div>
        `).join('');
    }

    function init() {
        selectedDate = AppData.getCurrentDate();
        statusFilter = 'all';
        ensureTodayCheckins();
        renderTable();
        renderActivityLog();
    }

    function ensureTodayCheckins() {
        const today = AppData.getCurrentDate();
        const todaySchedules = AppData.getSchedulesByDate(today).filter(s => s.status !== 'cancelled');
        const todayCheckins = AppData.getCheckinsByDate(today);
        
        todaySchedules.forEach(schedule => {
            const existing = todayCheckins.find(c => c.scheduleId === schedule.id);
            if (!existing) {
                AppData.addCheckin({
                    scheduleId: schedule.id,
                    volunteerId: schedule.volunteerId,
                    date: today,
                    checkInTime: null,
                    checkOutTime: null,
                    status: 'absent',
                    hours: 0
                });
            }
        });
    }

    function changeDate(date) {
        selectedDate = date;
        ensureTodayCheckins();
        renderTable();
        renderActivityLog();
    }

    function handleStatusFilter(value) {
        statusFilter = value;
        renderTable();
    }

    function getFilteredCheckins() {
        let checkins = AppData.getCheckinsByDate(selectedDate);
        
        if (statusFilter !== 'all') {
            checkins = checkins.filter(c => c.status === statusFilter);
        }
        
        return checkins;
    }

    function renderTable() {
        const checkins = getFilteredCheckins();
        const tbody = document.getElementById('checkinTableBody');
        
        document.getElementById('checkinCount').textContent = `共 ${checkins.length} 条记录`;

        if (checkins.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8">
                        <div class="empty-state">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                                <polyline points="22 4 12 14.01 9 11.01"/>
                            </svg>
                            <p>当日暂无签到记录</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = checkins.map(c => renderCheckinRow(c)).join('');
    }

    function renderCheckinRow(checkin) {
        const volunteer = AppData.getVolunteerById(checkin.volunteerId);
        const schedule = AppData.getScheduleById(checkin.scheduleId);
        const typeInfo = schedule ? (AppData.POSITION_TYPES[schedule.type] || {}) : {};
        
        const statusMap = {
            'on-time': { text: '准时', class: 'on-time' },
            'late': { text: '迟到', class: 'late' },
            'absent': { text: '缺勤', class: 'absent' },
            'leave': { text: '早退', class: 'leave' },
            'completed': { text: '已完成', class: 'on-time' }
        };
        const status = statusMap[checkin.status] || statusMap['absent'];

        const canCheckIn = !checkin.checkInTime;
        const canCheckOut = checkin.checkInTime && !checkin.checkOutTime;

        return `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <div class="avatar" style="background: ${volunteer?.avatarColor || '#ccc'};">
                            ${volunteer?.name.charAt(0) || '?'}
                        </div>
                        <div>
                            <div style="font-weight: 500;">${volunteer?.name || '未知'}</div>
                            <div style="font-size: 12px; color: var(--text-muted);">${volunteer?.phone || ''}</div>
                        </div>
                    </div>
                </td>
                <td><span class="tag tag-${schedule?.type || 'default'}">${typeInfo.name || '-'}</span></td>
                <td>${schedule?.timeSlot || '-'}</td>
                <td>${checkin.checkInTime || '<span style="color: var(--text-muted);">未签到</span>'}</td>
                <td>${checkin.checkOutTime || '<span style="color: var(--text-muted);">未签退</span>'}</td>
                <td>${checkin.hours ? checkin.hours.toFixed(1) + '小时' : '-'}</td>
                <td>
                    <div class="checkin-status ${status.class}">
                        <span class="icon"></span>
                        ${status.text}
                    </div>
                </td>
                <td>
                    <div class="table-actions">
                        ${canCheckIn ? `
                            <button class="btn btn-sm btn-success" onclick="CheckinWindow.checkIn('${checkin.id}')">签到</button>
                        ` : ''}
                        ${canCheckOut ? `
                            <button class="btn btn-sm btn-primary" onclick="CheckinWindow.checkOut('${checkin.id}')">签退</button>
                        ` : ''}
                        ${!canCheckIn && !canCheckOut ? `
                            <button class="btn btn-sm btn-secondary" onclick="CheckinWindow.editCheckin('${checkin.id}')">修正</button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }

    function checkIn(checkinId) {
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        
        const checkin = AppData.getCheckins().find(c => c.id === checkinId);
        if (!checkin) return;

        const schedule = AppData.getScheduleById(checkin.scheduleId);
        let status = 'on-time';
        
        if (schedule) {
            const scheduledStart = schedule.timeSlot.split('-')[0];
            const [schedH, schedM] = scheduledStart.split(':').map(Number);
            const [nowH, nowM] = timeStr.split(':').map(Number);
            const scheduledMinutes = schedH * 60 + schedM;
            const nowMinutes = nowH * 60 + nowM;
            
            if (nowMinutes > scheduledMinutes + 10) {
                status = 'late';
            }
        }

        AppData.updateCheckin(checkinId, {
            checkInTime: timeStr,
            status
        });

        const volunteer = AppData.getVolunteerById(checkin.volunteerId);
        AppData.addActivityLog('签到', `${volunteer?.name || '志愿者'} 签到 - ${status === 'late' ? '迟到' : '准时'}`);
        App.showToast(`${volunteer?.name || '志愿者'} 签到成功`, 'success');
        renderTable();
        renderActivityLog();
    }

    function checkOut(checkinId) {
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        
        const checkin = AppData.getCheckins().find(c => c.id === checkinId);
        if (!checkin || !checkin.checkInTime) return;

        const [inH, inM] = checkin.checkInTime.split(':').map(Number);
        const [outH, outM] = timeStr.split(':').map(Number);
        const hours = (outH * 60 + outM - inH * 60 - inM) / 60;

        let status = checkin.status;
        const schedule = AppData.getScheduleById(checkin.scheduleId);
        if (schedule) {
            const scheduledEnd = schedule.timeSlot.split('-')[1];
            const [schedH, schedM] = scheduledEnd.split(':').map(Number);
            const scheduledMinutes = schedH * 60 + schedM;
            const outMinutes = outH * 60 + outM;
            
            if (outMinutes < scheduledMinutes - 10 && status !== 'late') {
                status = 'leave';
            } else if (status === 'absent') {
                status = 'on-time';
            }
        }

        AppData.updateCheckin(checkinId, {
            checkOutTime: timeStr,
            hours: Math.max(0, parseFloat(hours.toFixed(1))),
            status
        });

        const volunteer = AppData.getVolunteerById(checkin.volunteerId);
        AppData.addActivityLog('签退', `${volunteer?.name || '志愿者'} 签退，服务 ${hours.toFixed(1)} 小时`);
        App.showToast(`${volunteer?.name || '志愿者'} 签退成功`, 'success');
        renderTable();
        renderActivityLog();
    }

    function editCheckin(checkinId) {
        const checkin = AppData.getCheckins().find(c => c.id === checkinId);
        if (!checkin) return;

        const content = `
            <form id="editCheckinForm">
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">签到时间</label>
                        <input type="time" class="form-input" id="editCheckInTime" value="${checkin.checkInTime || ''}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">签退时间</label>
                        <input type="time" class="form-input" id="editCheckOutTime" value="${checkin.checkOutTime || ''}">
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">状态</label>
                    <select class="form-select" id="editCheckinStatus">
                        <option value="on-time" ${checkin.status === 'on-time' ? 'selected' : ''}>准时</option>
                        <option value="late" ${checkin.status === 'late' ? 'selected' : ''}>迟到</option>
                        <option value="absent" ${checkin.status === 'absent' ? 'selected' : ''}>缺勤</option>
                        <option value="leave" ${checkin.status === 'leave' ? 'selected' : ''}>早退</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">备注原因</label>
                    <textarea class="form-textarea" id="editCheckinRemark" placeholder="请输入备注原因（选填）"></textarea>
                </div>
            </form>
        `;

        App.showModal('修正签到记录', content, [
            { text: '取消', type: 'btn-secondary', onClick: App.closeModal },
            { text: '保存', type: 'btn-primary', onClick: () => handleEditCheckin(checkinId) }
        ]);
    }

    function handleEditCheckin(checkinId) {
        const checkInTime = document.getElementById('editCheckInTime').value || null;
        const checkOutTime = document.getElementById('editCheckOutTime').value || null;
        const status = document.getElementById('editCheckinStatus').value;

        let hours = 0;
        if (checkInTime && checkOutTime) {
            const [inH, inM] = checkInTime.split(':').map(Number);
            const [outH, outM] = checkOutTime.split(':').map(Number);
            hours = (outH * 60 + outM - inH * 60 - inM) / 60;
        }

        AppData.updateCheckin(checkinId, {
            checkInTime,
            checkOutTime,
            status,
            hours: Math.max(0, parseFloat(hours.toFixed(1)))
        });

        AppData.addActivityLog('签到修正', `修正签到记录 #${checkinId}`);
        App.closeModal();
        App.showToast('签到记录已修正', 'success');
        renderTable();
        renderActivityLog();
    }

    function renderActivityLog() {
        const logs = AppData.getActivityLogs().slice(0, 10);
        const container = document.getElementById('activityLogList');

        if (logs.length === 0) {
            container.innerHTML = '<div style="font-size: 13px; color: var(--text-muted); text-align: center; padding: 20px;">暂无活动记录</div>';
            return;
        }

        container.innerHTML = logs.map(log => `
            <div class="activity-item">
                <div class="activity-time">${log.time}</div>
                <div class="activity-content">
                    <div class="activity-type">${log.type}</div>
                    <div class="activity-desc">${log.desc}</div>
                </div>
            </div>
        `).join('');
    }

    function exportCheckin() {
        const checkins = AppData.getCheckinsByDate(selectedDate);
        let csv = '志愿者,岗位,排班时段,签到时间,签退时间,服务时长,状态\n';
        
        checkins.forEach(c => {
            const volunteer = AppData.getVolunteerById(c.volunteerId);
            const schedule = AppData.getScheduleById(c.scheduleId);
            const typeInfo = schedule ? (AppData.POSITION_TYPES[schedule.type] || {}) : {};
            
            const statusMap = {
                'on-time': '准时',
                'late': '迟到',
                'absent': '缺勤',
                'leave': '早退'
            };
            
            csv += `"${volunteer?.name || '未知'}","${typeInfo.name || ''}","${schedule?.timeSlot || ''}","${c.checkInTime || ''}","${c.checkOutTime || ''}",${c.hours || 0},"${statusMap[c.status] || c.status}"\n`;
        });

        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `签到记录_${selectedDate}.csv`;
        link.click();
        
        App.showToast('导出成功', 'success');
    }

    return {
        render,
        init,
        changeDate,
        handleStatusFilter,
        checkIn,
        checkOut,
        editCheckin,
        exportCheckin
    };
})();

App.registerWindow('checkin', CheckinWindow);
