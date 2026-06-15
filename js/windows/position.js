const PositionWindow = (function() {
    let currentTab = 'published';
    let typeFilter = 'all';

    function render() {
        return `
            <div class="window active" id="positionWindow">
                <div class="window-header">
                    <div>
                        <div class="window-title">岗位需求</div>
                        <div class="window-subtitle">发布和管理各类型志愿服务岗位</div>
                    </div>
                    <div class="window-actions">
                        <button class="btn btn-secondary" onclick="PositionWindow.archiveCompleted()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="21 8 21 21 3 21 3 8"/>
                                <rect x="1" y="3" width="22" height="5"/>
                                <line x1="10" y1="12" x2="14" y2="12"/>
                            </svg>
                            归档活动
                        </button>
                        <button class="btn btn-primary" onclick="PositionWindow.showAddModal()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"/>
                                <line x1="5" y1="12" x2="19" y2="12"/>
                            </svg>
                            发布岗位
                        </button>
                    </div>
                </div>
                <div class="window-body">
                    <div class="card-grid" style="margin-bottom: 20px;">
                        ${renderStatCards()}
                    </div>

                    <div class="tabs" id="positionTabs">
                        <div class="tab-item active" data-tab="published" onclick="PositionWindow.switchTab('published')">
                            已发布 <span class="tag tag-success" style="margin-left: 6px;" id="publishedCount">0</span>
                        </div>
                        <div class="tab-item" data-tab="draft" onclick="PositionWindow.switchTab('draft')">
                            草稿箱 <span class="tag tag-default" style="margin-left: 6px;" id="draftCount">0</span>
                        </div>
                        <div class="tab-item" data-tab="archived" onclick="PositionWindow.switchTab('archived')">
                            已归档 <span class="tag tag-default" style="margin-left: 6px;" id="archivedCount">0</span>
                        </div>
                    </div>

                    <div class="toolbar">
                        <div class="toolbar-left">
                            <select class="filter-select" id="typeFilter" onchange="PositionWindow.handleTypeFilter(this.value)">
                                <option value="all">全部类型</option>
                                <option value="guide">讲解岗位</option>
                                <option value="ticket">检票岗位</option>
                                <option value="order">秩序维护</option>
                                <option value="activity">活动协助</option>
                            </select>
                        </div>
                        <div class="toolbar-right">
                            <span style="font-size: 13px; color: var(--text-secondary);" id="positionCount">共 0 个岗位</span>
                        </div>
                    </div>

                    <div class="tab-content active" id="tabContent">
                        <div class="card-grid" id="positionGrid">
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderStatCards() {
        const positions = AppData.getPositions();
        const published = positions.filter(p => p.status === 'published');
        const shortages = AppData.getShortageWarning();
        
        const cards = [
            { label: '已发布岗位', value: published.length, color: '#3b82f6', icon: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="15" x2="15" y2="15"/>' },
            { label: '缺岗预警', value: shortages.length, color: '#f59e0b', icon: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>' },
            { label: '讲解岗位', value: positions.filter(p => p.type === 'guide' && p.status === 'published').length, color: '#10b981', icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>' },
            { label: '活动协助', value: positions.filter(p => p.type === 'activity' && p.status === 'published').length, color: '#8b5cf6', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' }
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
        currentTab = 'published';
        typeFilter = 'all';
        updateCounts();
        renderPositions();
    }

    function updateCounts() {
        const positions = AppData.getPositions();
        document.getElementById('publishedCount').textContent = positions.filter(p => p.status === 'published').length;
        document.getElementById('draftCount').textContent = positions.filter(p => p.status === 'draft').length;
        document.getElementById('archivedCount').textContent = positions.filter(p => p.status === 'archived').length;
    }

    function switchTab(tab) {
        currentTab = tab;
        document.querySelectorAll('#positionTabs .tab-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.tab === tab) {
                item.classList.add('active');
            }
        });
        renderPositions();
    }

    function handleTypeFilter(value) {
        typeFilter = value;
        renderPositions();
    }

    function getFilteredPositions() {
        let positions = AppData.getPositions();
        positions = positions.filter(p => p.status === currentTab);
        
        if (typeFilter !== 'all') {
            positions = positions.filter(p => p.type === typeFilter);
        }
        
        positions.sort((a, b) => new Date(a.date) - new Date(b.date));
        return positions;
    }

    function renderPositions() {
        const positions = getFilteredPositions();
        const grid = document.getElementById('positionGrid');
        
        document.getElementById('positionCount').textContent = `共 ${positions.length} 个岗位`;

        if (positions.length === 0) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column: 1/-1;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <line x1="9" y1="9" x2="15" y2="9"/>
                        <line x1="9" y1="15" x2="15" y2="15"/>
                    </svg>
                    <p>暂无${currentTab === 'published' ? '已发布' : currentTab === 'draft' ? '草稿' : '已归档'}岗位</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = positions.map(p => renderPositionCard(p)).join('');
    }

    function renderPositionCard(position) {
        const typeInfo = AppData.POSITION_TYPES[position.type] || {};
        const assignedCount = AppData.getSchedules().filter(s => s.positionId === position.id).length;
        const progress = Math.min(100, (assignedCount / position.requiredNumber) * 100);
        const isShortage = assignedCount < position.requiredNumber;

        const typeColors = {
            guide: { bg: '#dbeafe', text: '#1d4ed8', border: '#3b82f6' },
            ticket: { bg: '#d1fae5', text: '#059669', border: '#10b981' },
            order: { bg: '#fef3c7', text: '#b45309', border: '#f59e0b' },
            activity: { bg: '#ede9fe', text: '#6d28d9', border: '#8b5cf6' }
        };
        const colors = typeColors[position.type] || typeColors.guide;

        return `
            <div class="card" style="border-left: 4px solid ${colors.border};">
                <div class="card-header">
                    <div>
                        <div class="card-title">${position.name}</div>
                        <div style="display: flex; gap: 8px; margin-top: 4px;">
                            <span class="tag" style="background: ${colors.bg}; color: ${colors.text};">
                                ${typeInfo.name || position.type}
                            </span>
                            ${isShortage ? '<span class="tag tag-warning">缺人</span>' : '<span class="tag tag-success">招满</span>'}
                        </div>
                    </div>
                </div>
                <div class="card-content">
                    <div style="margin-bottom: 12px;">
                        <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 6px;">
                            📅 ${position.date} · ${position.timeSlot}
                        </div>
                        <div style="font-size: 13px; color: var(--text-secondary);">
                            👥 需要 ${position.requiredNumber} 人，已安排 ${assignedCount} 人
                        </div>
                    </div>
                    <div class="progress-bar" style="margin-bottom: 12px;">
                        <div class="progress-fill" style="width: ${progress}%; background: ${isShortage ? 'var(--warning-color)' : 'var(--success-color)'};"></div>
                    </div>
                    <div style="font-size: 12px; color: var(--text-muted); line-height: 1.5; margin-bottom: 12px;">
                        ${position.description}
                    </div>
                    <div style="margin-bottom: 12px;">
                        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px;">技能要求：</div>
                        <div class="skill-tags">
                            ${position.requiredSkills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
                        </div>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        ${currentTab === 'published' ? `
                            <button class="btn btn-sm btn-secondary" style="flex: 1;" onclick="PositionWindow.goToSchedule('${position.id}')">去排班</button>
                            <button class="btn btn-sm btn-secondary" onclick="PositionWindow.editPosition('${position.id}')">编辑</button>
                        ` : ''}
                        ${currentTab === 'draft' ? `
                            <button class="btn btn-sm btn-primary" style="flex: 1;" onclick="PositionWindow.publishPosition('${position.id}')">发布</button>
                            <button class="btn btn-sm btn-secondary" onclick="PositionWindow.editPosition('${position.id}')">编辑</button>
                        ` : ''}
                        ${currentTab === 'archived' ? `
                            <button class="btn btn-sm btn-secondary" style="flex: 1;" onclick="PositionWindow.viewDetail('${position.id}')">查看详情</button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    function showAddModal() {
        const content = renderPositionForm({});
        
        App.showModal('发布岗位', content, [
            { text: '取消', type: 'btn-secondary', onClick: App.closeModal },
            { text: '存为草稿', type: 'btn-secondary', onClick: () => handleSave('draft') },
            { text: '发布', type: 'btn-primary', onClick: () => handleSave('published') }
        ], { large: true });
    }

    function editPosition(id) {
        const position = AppData.getPositionById(id);
        if (!position) return;
        
        const content = renderPositionForm(position);
        
        App.showModal('编辑岗位', content, [
            { text: '取消', type: 'btn-secondary', onClick: App.closeModal },
            { text: '保存', type: 'btn-primary', onClick: () => handleEditSave(id) }
        ], { large: true });
    }

    function renderPositionForm(position) {
        const name = position.name || '';
        const type = position.type || 'guide';
        const description = position.description || '';
        const requiredSkills = position.requiredSkills || [];
        const requiredNumber = position.requiredNumber || 1;
        const date = position.date || AppData.getCurrentDate();
        const timeSlot = position.timeSlot || '09:00-12:00';

        return `
            <form id="positionForm">
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">岗位名称 <span class="required">*</span></label>
                        <input type="text" class="form-input" id="formPosName" value="${name}" placeholder="请输入岗位名称">
                    </div>
                    <div class="form-group">
                        <label class="form-label">岗位类型 <span class="required">*</span></label>
                        <select class="form-select" id="formPosType" onchange="PositionWindow.onTypeChange(this.value)">
                            <option value="guide" ${type === 'guide' ? 'selected' : ''}>讲解</option>
                            <option value="ticket" ${type === 'ticket' ? 'selected' : ''}>检票</option>
                            <option value="order" ${type === 'order' ? 'selected' : ''}>秩序维护</option>
                            <option value="activity" ${type === 'activity' ? 'selected' : ''}>活动协助</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">岗位描述</label>
                    <textarea class="form-textarea" id="formPosDesc" placeholder="请输入岗位描述">${description}</textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">服务日期 <span class="required">*</span></label>
                        <input type="date" class="form-input" id="formPosDate" value="${date}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">服务时段 <span class="required">*</span></label>
                        <select class="form-select" id="formPosTimeSlot">
                            <option value="09:00-12:00" ${timeSlot === '09:00-12:00' ? 'selected' : ''}>上午 09:00-12:00</option>
                            <option value="14:00-17:00" ${timeSlot === '14:00-17:00' ? 'selected' : ''}>下午 14:00-17:00</option>
                            <option value="09:00-17:00" ${timeSlot === '09:00-17:00' ? 'selected' : ''}>全天 09:00-17:00</option>
                            <option value="18:00-21:00" ${timeSlot === '18:00-21:00' ? 'selected' : ''}>晚间 18:00-21:00</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">需求人数 <span class="required">*</span></label>
                        <input type="number" class="form-input" id="formPosNumber" value="${requiredNumber}" min="1" max="50">
                    </div>
                    <div class="form-group">
                        <label class="form-label">技能要求</label>
                        <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px;" id="skillRequirementContainer">
                            ${AppData.SKILLS.map(s => `
                                <label style="display: flex; align-items: center; gap: 4px; cursor: pointer; font-size: 13px;">
                                    <input type="checkbox" value="${s}" ${requiredSkills.includes(s) ? 'checked' : ''} onchange="PositionWindow.toggleSkillReq('${s}')">
                                    ${s}
                                </label>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </form>
        `;
    }

    function onTypeChange(type) {
        const defaultSkills = {
            guide: ['讲解'],
            ticket: ['检票'],
            order: ['秩序维护'],
            activity: ['活动协助']
        };
        const skills = defaultSkills[type] || [];
        
        document.querySelectorAll('#skillRequirementContainer input[type="checkbox"]').forEach(cb => {
            cb.checked = skills.includes(cb.value);
        });
    }

    function toggleSkillReq(skill) {
    }

    function getFormData() {
        const name = document.getElementById('formPosName').value.trim();
        const type = document.getElementById('formPosType').value;
        const date = document.getElementById('formPosDate').value;
        const timeSlot = document.getElementById('formPosTimeSlot').value;
        const requiredNumber = parseInt(document.getElementById('formPosNumber').value) || 1;
        const description = document.getElementById('formPosDesc').value.trim();

        if (!name) {
            App.showToast('请输入岗位名称', 'error');
            return null;
        }
        if (!date) {
            App.showToast('请选择服务日期', 'error');
            return null;
        }

        const requiredSkills = [];
        document.querySelectorAll('#skillRequirementContainer input[type="checkbox"]:checked').forEach(cb => {
            requiredSkills.push(cb.value);
        });

        return {
            name,
            type,
            description,
            requiredSkills,
            requiredNumber,
            date,
            timeSlot
        };
    }

    function handleSave(status) {
        const data = getFormData();
        if (!data) return;

        data.status = status;
        AppData.addPosition(data);
        AppData.addActivityLog('岗位', `${status === 'published' ? '发布' : '创建草稿'}岗位 ${data.name}`);
        App.closeModal();
        App.showToast(`岗位${status === 'published' ? '发布' : '保存'}成功`, 'success');
        updateCounts();
        renderPositions();
        App.updateWarningPanel();
    }

    function handleEditSave(id) {
        const data = getFormData();
        if (!data) return;

        AppData.updatePosition(id, data);
        AppData.addActivityLog('岗位', `更新岗位 ${data.name}`);
        App.closeModal();
        App.showToast('岗位信息已更新', 'success');
        updateCounts();
        renderPositions();
        App.updateWarningPanel();
    }

    function publishPosition(id) {
        const position = AppData.getPositionById(id);
        if (!position) return;

        AppData.updatePosition(id, { status: 'published' });
        AppData.addActivityLog('岗位', `发布岗位 ${position.name}`);
        App.showToast('岗位已发布', 'success');
        updateCounts();
        renderPositions();
        App.updateWarningPanel();
    }

    function goToSchedule(positionId) {
        App.switchWindow('schedule');
        setTimeout(() => {
            if (typeof ScheduleWindow !== 'undefined' && ScheduleWindow.focusPosition) {
                ScheduleWindow.focusPosition(positionId);
            }
        }, 100);
    }

    function viewDetail(id) {
        const position = AppData.getPositionById(id);
        if (!position) return;

        const schedules = AppData.getSchedules().filter(s => s.positionId === id);
        const typeInfo = AppData.POSITION_TYPES[position.type] || {};

        const content = `
            <div>
                <div style="margin-bottom: 16px;">
                    <div style="font-size: 18px; font-weight: 600; margin-bottom: 8px;">${position.name}</div>
                    <div class="tag tag-primary">${typeInfo.name || position.type}</div>
                </div>
                <div style="margin-bottom: 16px;">
                    <div style="font-weight: 600; margin-bottom: 8px;">基本信息</div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 13px;">
                        <div><span style="color: var(--text-muted);">日期：</span>${position.date}</div>
                        <div><span style="color: var(--text-muted);">时段：</span>${position.timeSlot}</div>
                        <div><span style="color: var(--text-muted);">需求人数：</span>${position.requiredNumber}人</div>
                        <div><span style="color: var(--text-muted);">已安排：</span>${schedules.length}人</div>
                    </div>
                </div>
                <div style="margin-bottom: 16px;">
                    <div style="font-weight: 600; margin-bottom: 8px;">技能要求</div>
                    <div class="skill-tags">
                        ${position.requiredSkills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
                    </div>
                </div>
                <div>
                    <div style="font-weight: 600; margin-bottom: 8px;">岗位描述</div>
                    <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.6;">
                        ${position.description || '暂无描述'}
                    </div>
                </div>
            </div>
        `;

        App.showModal('岗位详情', content, [
            { text: '关闭', type: 'btn-secondary', onClick: App.closeModal }
        ]);
    }

    function archiveCompleted() {
        const positions = AppData.getPositions();
        const today = new Date(AppData.getCurrentDate());
        let archivedCount = 0;

        positions.forEach(p => {
            if (p.status === 'published' && new Date(p.date) < today) {
                AppData.archiveActivity(p.id);
                archivedCount++;
            }
        });

        if (archivedCount > 0) {
            AppData.addActivityLog('归档', `归档了 ${archivedCount} 个已结束岗位`);
            App.showToast(`已归档 ${archivedCount} 个已结束岗位`, 'success');
            updateCounts();
            renderPositions();
        } else {
            App.showToast('没有需要归档的岗位', 'info');
        }
    }

    return {
        render,
        init,
        switchTab,
        handleTypeFilter,
        showAddModal,
        editPosition,
        publishPosition,
        goToSchedule,
        viewDetail,
        archiveCompleted,
        onTypeChange,
        toggleSkillReq
    };
})();

App.registerWindow('position', PositionWindow);
