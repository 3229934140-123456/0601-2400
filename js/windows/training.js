const TrainingWindow = (function() {
    let currentTab = 'all';
    let searchKeyword = '';

    function render() {
        return `
            <div class="window active" id="trainingWindow">
                <div class="window-header">
                    <div>
                        <div class="window-title">培训记录</div>
                        <div class="window-subtitle">管理培训课程、记录完成情况</div>
                    </div>
                    <div class="window-actions">
                        <button class="btn btn-secondary" onclick="TrainingWindow.exportTraining()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="7 10 12 15 17 10"/>
                                <line x1="12" y1="15" x2="12" y2="3"/>
                            </svg>
                            导出培训记录
                        </button>
                        <button class="btn btn-primary" onclick="TrainingWindow.showAddModal()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"/>
                                <line x1="5" y1="12" x2="19" y2="12"/>
                            </svg>
                            新建培训
                        </button>
                    </div>
                </div>
                <div class="window-body">
                    <div class="card-grid" style="margin-bottom: 20px;">
                        ${renderStatCards()}
                    </div>

                    <div class="tabs" id="trainingTabs">
                        <div class="tab-item active" data-tab="all" onclick="TrainingWindow.switchTab('all')">
                            全部培训
                        </div>
                        <div class="tab-item" data-tab="upcoming" onclick="TrainingWindow.switchTab('upcoming')">
                            即将开始
                        </div>
                        <div class="tab-item" data-tab="completed" onclick="TrainingWindow.switchTab('completed')">
                            已完成
                        </div>
                    </div>

                    <div class="toolbar">
                        <div class="toolbar-left">
                            <div class="search-box">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="11" cy="11" r="8"/>
                                    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                </svg>
                                <input type="text" placeholder="搜索培训名称、讲师..." oninput="TrainingWindow.handleSearch(this.value)">
                            </div>
                        </div>
                        <div class="toolbar-right">
                            <span style="font-size: 13px; color: var(--text-secondary);" id="trainingCount">共 0 个培训</span>
                        </div>
                    </div>

                    <div class="card-grid" id="trainingGrid">
                    </div>
                </div>
            </div>
        `;
    }

    function renderStatCards() {
        const trainings = AppData.getTrainings();
        const total = trainings.length;
        const completed = trainings.filter(t => t.status === 'completed').length;
        const upcoming = trainings.filter(t => t.status === 'upcoming').length;
        const totalParticipants = trainings.reduce((sum, t) => sum + t.participants.length, 0);

        const cards = [
            { label: '培训总数', value: total, color: '#3b82f6', icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>' },
            { label: '已完成', value: completed, color: '#10b981', icon: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>' },
            { label: '即将开始', value: upcoming, color: '#f59e0b', icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' },
            { label: '参与人次', value: totalParticipants, color: '#8b5cf6', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' }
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
        currentTab = 'all';
        searchKeyword = '';
        renderTrainings();
    }

    function switchTab(tab) {
        currentTab = tab;
        document.querySelectorAll('#trainingTabs .tab-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.tab === tab) {
                item.classList.add('active');
            }
        });
        renderTrainings();
    }

    function handleSearch(value) {
        searchKeyword = value;
        renderTrainings();
    }

    function getFilteredTrainings() {
        let trainings = AppData.getTrainings();
        
        if (currentTab !== 'all') {
            trainings = trainings.filter(t => t.status === currentTab);
        }
        
        if (searchKeyword) {
            const keyword = searchKeyword.toLowerCase();
            trainings = trainings.filter(t => 
                t.name.toLowerCase().includes(keyword) || 
                t.trainer.toLowerCase().includes(keyword)
            );
        }
        
        trainings.sort((a, b) => new Date(a.date) - new Date(b.date));
        return trainings;
    }

    function renderTrainings() {
        const trainings = getFilteredTrainings();
        const grid = document.getElementById('trainingGrid');
        
        document.getElementById('trainingCount').textContent = `共 ${trainings.length} 个培训`;

        if (trainings.length === 0) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column: 1/-1;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                    </svg>
                    <p>暂无培训记录</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = trainings.map(t => renderTrainingCard(t)).join('');
    }

    function renderTrainingCard(training) {
        const isCompleted = training.status === 'completed';
        const isUpcoming = training.status === 'upcoming';
        
        let statusTag = '';
        let statusColor = '';
        if (isCompleted) {
            statusTag = '已完成';
            statusColor = 'success';
        } else if (isUpcoming) {
            statusTag = '即将开始';
            statusColor = 'warning';
        }

        return `
            <div class="card">
                <div class="card-header">
                    <div class="card-title" style="font-size: 15px;">${training.name}</div>
                    <span class="tag tag-${statusColor}">${statusTag}</span>
                </div>
                <div class="card-content">
                    <div style="margin-bottom: 12px; font-size: 13px;">
                        <div style="margin-bottom: 6px;">
                            <span style="color: var(--text-muted);">📅</span> ${training.date} ${training.time}
                        </div>
                        <div style="margin-bottom: 6px;">
                            <span style="color: var(--text-muted);">📍</span> ${training.location}
                        </div>
                        <div>
                            <span style="color: var(--text-muted);">👨‍🏫</span> ${training.trainer}
                        </div>
                    </div>
                    <div style="margin-bottom: 12px;">
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 6px;">
                            已报名 ${training.participants.length} 人
                        </div>
                        <div style="display: flex; flex-wrap: wrap; gap: -4px;">
                            ${training.participants.slice(0, 5).map(pid => {
                                const v = AppData.getVolunteerById(pid);
                                return v ? `<div class="avatar avatar-sm" style="background: ${v.avatarColor}; margin-left: -4px; border: 2px solid white;" title="${v.name}">${v.name.charAt(0)}</div>` : '';
                            }).join('')}
                            ${training.participants.length > 5 ? `<div style="width: 24px; height: 24px; border-radius: 50%; background: var(--bg-tertiary); display: flex; align-items: center; justify-content: center; font-size: 10px; color: var(--text-muted); margin-left: -4px; border: 2px solid white;">+${training.participants.length - 5}</div>` : ''}
                        </div>
                    </div>
                    <div style="font-size: 12px; color: var(--text-muted); line-height: 1.5; margin-bottom: 12px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                        ${training.description}
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-sm btn-secondary" style="flex: 1;" onclick="TrainingWindow.viewDetail('${training.id}')">详情</button>
                        ${isUpcoming ? `
                            <button class="btn btn-sm btn-primary" onclick="TrainingWindow.markComplete('${training.id}')">完成</button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    function showAddModal() {
        const content = renderTrainingForm({});
        
        App.showModal('新建培训', content, [
            { text: '取消', type: 'btn-secondary', onClick: App.closeModal },
            { text: '保存', type: 'btn-primary', onClick: handleAddSubmit }
        ], { large: true });
    }

    function renderTrainingForm(training) {
        const name = training.name || '';
        const date = training.date || '';
        const time = training.time || '14:00-17:00';
        const location = training.location || '';
        const trainer = training.trainer || '';
        const description = training.description || '';
        const participants = training.participants || [];

        const volunteers = AppData.getVolunteers().filter(v => v.status === 'active');

        return `
            <form id="trainingForm">
                <div class="form-group">
                    <label class="form-label">培训名称 <span class="required">*</span></label>
                    <input type="text" class="form-input" id="formTrainingName" value="${name}" placeholder="请输入培训名称">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">培训日期 <span class="required">*</span></label>
                        <input type="date" class="form-input" id="formTrainingDate" value="${date}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">培训时间</label>
                        <input type="text" class="form-input" id="formTrainingTime" value="${time}" placeholder="如：14:00-17:00">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">培训地点</label>
                        <input type="text" class="form-input" id="formTrainingLocation" value="${location}" placeholder="请输入培训地点">
                    </div>
                    <div class="form-group">
                        <label class="form-label">讲师</label>
                        <input type="text" class="form-input" id="formTrainingTrainer" value="${trainer}" placeholder="请输入讲师姓名">
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">培训描述</label>
                    <textarea class="form-textarea" id="formTrainingDesc" placeholder="请输入培训描述">${description}</textarea>
                </div>
                <div class="form-group">
                    <label class="form-label">参与人员</label>
                    <div style="max-height: 150px; overflow-y: auto; border: 1px solid var(--border-color); border-radius: 8px; padding: 10px;">
                        ${volunteers.map(v => `
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; padding: 4px 0;">
                                <input type="checkbox" value="${v.id}" ${participants.includes(v.id) ? 'checked' : ''} class="training-participant">
                                <div class="avatar avatar-sm" style="background: ${v.avatarColor};">${v.name.charAt(0)}</div>
                                <span style="font-size: 13px;">${v.name}</span>
                                <span style="font-size: 11px; color: var(--text-muted);">${v.skills.join('、')}</span>
                            </label>
                        `).join('')}
                    </div>
                </div>
            </form>
        `;
    }

    function getFormData() {
        const name = document.getElementById('formTrainingName').value.trim();
        const date = document.getElementById('formTrainingDate').value;
        const time = document.getElementById('formTrainingTime').value.trim();
        const location = document.getElementById('formTrainingLocation').value.trim();
        const trainer = document.getElementById('formTrainingTrainer').value.trim();
        const description = document.getElementById('formTrainingDesc').value.trim();

        if (!name) {
            App.showToast('请输入培训名称', 'error');
            return null;
        }
        if (!date) {
            App.showToast('请选择培训日期', 'error');
            return null;
        }

        const participants = [];
        document.querySelectorAll('.training-participant:checked').forEach(cb => {
            participants.push(cb.value);
        });

        const today = new Date(AppData.getCurrentDate());
        const trainingDate = new Date(date);
        const status = trainingDate < today ? 'completed' : 'upcoming';

        return {
            name,
            date,
            time,
            location,
            trainer,
            description,
            participants,
            status
        };
    }

    function handleAddSubmit() {
        const data = getFormData();
        if (!data) return;

        AppData.addTraining(data);
        AppData.addActivityLog('培训', `创建培训: ${data.name}`);
        App.closeModal();
        App.showToast('培训创建成功', 'success');
        renderTrainings();
    }

    function viewDetail(id) {
        const training = AppData.getTrainingById(id);
        if (!training) return;

        const participants = training.participants.map(pid => AppData.getVolunteerById(pid)).filter(Boolean);
        const isCompleted = training.status === 'completed';

        const content = `
            <div>
                <div style="margin-bottom: 20px;">
                    <div style="font-size: 20px; font-weight: 600; margin-bottom: 8px;">${training.name}</div>
                    <span class="tag tag-${isCompleted ? 'success' : 'warning'}">${isCompleted ? '已完成' : '即将开始'}</span>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                    <div>
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">培训日期</div>
                        <div style="font-weight: 500;">${training.date}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">培训时间</div>
                        <div style="font-weight: 500;">${training.time}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">培训地点</div>
                        <div style="font-weight: 500;">${training.location}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">讲师</div>
                        <div style="font-weight: 500;">${training.trainer}</div>
                    </div>
                </div>
                <div style="margin-bottom: 20px;">
                    <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">培训描述</div>
                    <div style="font-size: 14px; line-height: 1.6; color: var(--text-secondary);">${training.description}</div>
                </div>
                <div>
                    <div style="font-size: 14px; font-weight: 600; margin-bottom: 12px;">
                        参与人员 (${participants.length}人)
                    </div>
                    <div style="max-height: 200px; overflow-y: auto;">
                        ${participants.length === 0 ? 
                            '<div style="font-size: 13px; color: var(--text-muted);">暂无参与人员</div>' :
                            participants.map(v => `
                                <div style="display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--border-light);">
                                    <div class="avatar avatar-sm" style="background: ${v.avatarColor};">${v.name.charAt(0)}</div>
                                    <div style="flex: 1;">
                                        <div style="font-size: 13px; font-weight: 500;">${v.name}</div>
                                        <div style="font-size: 11px; color: var(--text-muted);">${v.skills.join('、')}</div>
                                    </div>
                                    ${isCompleted ? '<span class="tag tag-success">已完成</span>' : ''}
                                </div>
                            `).join('')
                        }
                    </div>
                </div>
            </div>
        `;

        const footerButtons = [
            { text: '关闭', type: 'btn-secondary', onClick: App.closeModal }
        ];

        if (!isCompleted) {
            footerButtons.push({ text: '标记完成', type: 'btn-primary', onClick: () => { App.closeModal(); markComplete(id); } });
        }

        App.showModal('培训详情', content, footerButtons, { large: true });
    }

    function markComplete(id) {
        const training = AppData.getTrainingById(id);
        if (!training) return;

        AppData.updateTraining(id, { status: 'completed' });
        AppData.addActivityLog('培训', `培训 ${training.name} 已完成，共${training.participants.length}人参与`);
        App.showToast('培训已标记为完成', 'success');
        renderTrainings();
    }

    function exportTraining() {
        const trainings = AppData.getTrainings();
        let csv = '培训名称,日期,时间,地点,讲师,参与人数,状态\n';
        
        trainings.forEach(t => {
            const statusMap = { 'upcoming': '即将开始', 'completed': '已完成' };
            csv += `"${t.name}","${t.date}","${t.time}","${t.location}","${t.trainer}",${t.participants.length},"${statusMap[t.status] || t.status}"\n`;
        });

        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `培训记录_${AppData.getCurrentDate()}.csv`;
        link.click();
        
        App.showToast('导出成功', 'success');
    }

    return {
        render,
        init,
        switchTab,
        handleSearch,
        showAddModal,
        viewDetail,
        markComplete,
        exportTraining
    };
})();

App.registerWindow('training', TrainingWindow);
