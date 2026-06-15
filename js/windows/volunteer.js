const VolunteerWindow = (function() {
    let currentPage = 1;
    const pageSize = 10;
    let searchKeyword = '';
    let statusFilter = 'all';
    let skillFilter = 'all';

    function render() {
        return `
            <div class="window active" id="volunteerWindow">
                <div class="window-header">
                    <div>
                        <div class="window-title">志愿者档案</div>
                        <div class="window-subtitle">管理志愿者基本信息、技能和服务时段</div>
                    </div>
                    <div class="window-actions">
                        <button class="btn btn-secondary" onclick="VolunteerWindow.exportData()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="7 10 12 15 17 10"/>
                                <line x1="12" y1="15" x2="12" y2="3"/>
                            </svg>
                            导出名单
                        </button>
                        <button class="btn btn-primary" onclick="VolunteerWindow.showAddModal()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"/>
                                <line x1="5" y1="12" x2="19" y2="12"/>
                            </svg>
                            添加志愿者
                        </button>
                    </div>
                </div>
                <div class="window-body">
                    <div class="card-grid" style="margin-bottom: 20px;">
                        ${renderStatCards()}
                    </div>
                    
                    <div class="toolbar">
                        <div class="toolbar-left">
                            <div class="search-box">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="11" cy="11" r="8"/>
                                    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                </svg>
                                <input type="text" placeholder="搜索志愿者姓名、电话..." id="searchInput" oninput="VolunteerWindow.handleSearch(this.value)">
                            </div>
                            <select class="filter-select" id="statusFilter" onchange="VolunteerWindow.handleStatusFilter(this.value)">
                                <option value="all">全部状态</option>
                                <option value="active">在岗</option>
                                <option value="inactive">离岗</option>
                            </select>
                            <select class="filter-select" id="skillFilter" onchange="VolunteerWindow.handleSkillFilter(this.value)">
                                <option value="all">全部技能</option>
                                ${AppData.SKILLS.map(s => `<option value="${s}">${s}</option>`).join('')}
                            </select>
                        </div>
                        <div class="toolbar-right">
                            <span style="font-size: 13px; color: var(--text-secondary);" id="totalCount">共 0 人</span>
                        </div>
                    </div>

                    <table class="data-table" id="volunteerTable">
                        <thead>
                            <tr>
                                <th>志愿者</th>
                                <th>联系电话</th>
                                <th>技能标签</th>
                                <th>累计服务</th>
                                <th>加入时间</th>
                                <th>状态</th>
                                <th style="width: 180px;">操作</th>
                            </tr>
                        </thead>
                        <tbody id="volunteerTableBody">
                        </tbody>
                    </table>

                    <div class="pagination">
                        <div class="pagination-info" id="paginationInfo">显示 0-0 条，共 0 条</div>
                        <div class="pagination-controls" id="paginationControls">
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderStatCards() {
        const stats = AppData.getStats();
        const cards = [
            { label: '志愿者总数', value: stats.totalVolunteers, color: '#3b82f6', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
            { label: '在岗志愿者', value: stats.activeVolunteers, color: '#10b981', icon: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>' },
            { label: '累计服务时长', value: stats.totalHours + '小时', color: '#f59e0b', icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' },
            { label: '本月排班', value: stats.monthSchedules + '次', color: '#8b5cf6', icon: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' }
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
        currentPage = 1;
        searchKeyword = '';
        statusFilter = 'all';
        skillFilter = 'all';
        renderTable();
    }

    function getFilteredVolunteers() {
        let volunteers = AppData.getVolunteers();
        
        if (searchKeyword) {
            const keyword = searchKeyword.toLowerCase();
            volunteers = volunteers.filter(v => 
                v.name.toLowerCase().includes(keyword) || 
                v.phone.includes(keyword)
            );
        }
        
        if (statusFilter !== 'all') {
            volunteers = volunteers.filter(v => v.status === statusFilter);
        }
        
        if (skillFilter !== 'all') {
            volunteers = volunteers.filter(v => v.skills.includes(skillFilter));
        }
        
        return volunteers;
    }

    function renderTable() {
        const volunteers = getFilteredVolunteers();
        const total = volunteers.length;
        const totalPages = Math.ceil(total / pageSize);
        const start = (currentPage - 1) * pageSize;
        const end = Math.min(start + pageSize, total);
        const pageData = volunteers.slice(start, end);

        document.getElementById('totalCount').textContent = `共 ${total} 人`;
        document.getElementById('paginationInfo').textContent = `显示 ${total > 0 ? start + 1 : 0}-${end} 条，共 ${total} 条`;

        const tbody = document.getElementById('volunteerTableBody');
        if (pageData.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="empty-state">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                                <circle cx="9" cy="7" r="4"/>
                            </svg>
                            <p>暂无志愿者数据</p>
                        </div>
                    </td>
                </tr>
            `;
        } else {
            tbody.innerHTML = pageData.map(v => renderVolunteerRow(v)).join('');
        }

        renderPagination(totalPages);
    }

    function renderVolunteerRow(volunteer) {
        const avgScore = AppData.getAverageScore(volunteer.id);
        const scoreStars = avgScore > 0 ? '★'.repeat(Math.round(avgScore)) + '☆'.repeat(5 - Math.round(avgScore)) : '-';
        
        return `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <div class="avatar" style="background: ${volunteer.avatarColor};">
                            ${volunteer.name.charAt(0)}
                        </div>
                        <div>
                            <div style="font-weight: 500;">${volunteer.name}</div>
                            <div style="font-size: 12px; color: var(--text-muted);">${volunteer.gender} · ${volunteer.age}岁</div>
                        </div>
                    </div>
                </td>
                <td>${volunteer.phone}</td>
                <td>
                    <div class="skill-tags" style="margin: 0;">
                        ${volunteer.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
                    </div>
                </td>
                <td>
                    <div style="font-weight: 500;">${volunteer.totalHours}小时</div>
                    <div style="font-size: 12px; color: var(--text-muted);">${volunteer.serviceCount}次服务 · ${scoreStars}</div>
                </td>
                <td>${volunteer.joinDate}</td>
                <td>
                    <span class="status-dot ${volunteer.status}"></span>
                    <span style="color: ${volunteer.status === 'active' ? 'var(--success-color)' : 'var(--text-muted)'};">
                        ${volunteer.status === 'active' ? '在岗' : '离岗'}
                    </span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-sm btn-secondary" onclick="VolunteerWindow.showDetail('${volunteer.id}')">详情</button>
                        <button class="btn btn-sm btn-secondary" onclick="VolunteerWindow.showEditModal('${volunteer.id}')">编辑</button>
                    </div>
                </td>
            </tr>
        `;
    }

    function renderPagination(totalPages) {
        const container = document.getElementById('paginationControls');
        let html = '';
        
        html += `<button class="page-btn" onclick="VolunteerWindow.goToPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>‹</button>`;
        
        const maxVisible = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        
        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }
        
        for (let i = startPage; i <= endPage; i++) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="VolunteerWindow.goToPage(${i})">${i}</button>`;
        }
        
        html += `<button class="page-btn" onclick="VolunteerWindow.goToPage(${currentPage + 1})" ${currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}>›</button>`;
        
        container.innerHTML = html;
    }

    function handleSearch(value) {
        searchKeyword = value;
        currentPage = 1;
        renderTable();
    }

    function handleStatusFilter(value) {
        statusFilter = value;
        currentPage = 1;
        renderTable();
    }

    function handleSkillFilter(value) {
        skillFilter = value;
        currentPage = 1;
        renderTable();
    }

    function goToPage(page) {
        const total = getFilteredVolunteers().length;
        const totalPages = Math.ceil(total / pageSize);
        if (page >= 1 && page <= totalPages) {
            currentPage = page;
            renderTable();
        }
    }

    function showAddModal() {
        const content = renderVolunteerForm({});
        
        App.showModal('添加志愿者', content, [
            { text: '取消', type: 'btn-secondary', onClick: App.closeModal },
            { text: '保存', type: 'btn-primary', onClick: handleAddSubmit }
        ]);
    }

    function showEditModal(id) {
        const volunteer = AppData.getVolunteerById(id);
        if (!volunteer) return;
        
        const content = renderVolunteerForm(volunteer);
        
        App.showModal('编辑志愿者', content, [
            { text: '取消', type: 'btn-secondary', onClick: App.closeModal },
            { text: '保存', type: 'btn-primary', onClick: () => handleEditSubmit(id) }
        ]);
    }

    function renderVolunteerForm(volunteer) {
        const name = volunteer.name || '';
        const phone = volunteer.phone || '';
        const gender = volunteer.gender || '男';
        const age = volunteer.age || '';
        const skills = volunteer.skills || [];
        const status = volunteer.status || 'active';
        const availableTimes = volunteer.availableTimes || {};
        const remark = volunteer.remark || '';

        const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        const slots = ['上午', '下午', '晚上'];

        return `
            <form id="volunteerForm">
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">姓名 <span class="required">*</span></label>
                        <input type="text" class="form-input" id="formName" value="${name}" placeholder="请输入姓名">
                    </div>
                    <div class="form-group">
                        <label class="form-label">联系电话 <span class="required">*</span></label>
                        <input type="tel" class="form-input" id="formPhone" value="${phone}" placeholder="请输入手机号">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">性别</label>
                        <select class="form-select" id="formGender">
                            <option value="男" ${gender === '男' ? 'selected' : ''}>男</option>
                            <option value="女" ${gender === '女' ? 'selected' : ''}>女</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">年龄</label>
                        <input type="number" class="form-input" id="formAge" value="${age}" placeholder="请输入年龄">
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">技能标签</label>
                    <div class="skill-tags" id="skillTagsContainer">
                        ${skills.map(s => `<span class="skill-tag">${s}<span class="remove" onclick="VolunteerWindow.removeSkillTag(this, '${s}')">&times;</span></span>`).join('')}
                    </div>
                    <div style="margin-top: 8px; display: flex; gap: 8px; flex-wrap: wrap;">
                        ${AppData.SKILLS.map(s => `
                            <button type="button" class="btn btn-sm ${skills.includes(s) ? 'btn-primary' : 'btn-secondary'}" 
                                    id="skillBtn_${s}" onclick="VolunteerWindow.toggleSkill('${s}')">
                                ${s}
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">可服务时段</label>
                    <div class="time-slot-grid">
                        ${days.map(day => `<div class="time-slot-day">${day}</div>`).join('')}
                        ${slots.map(slot => 
                            days.map(day => {
                                const isAvailable = availableTimes[day] && availableTimes[day].includes(slot);
                                return `<div class="time-slot ${isAvailable ? 'available' : 'unavailable'}" 
                                            data-day="${day}" data-slot="${slot}"
                                            onclick="VolunteerWindow.toggleTimeSlot(this)">
                                        </div>`;
                            }).join('')
                        ).join('')}
                    </div>
                    <div class="form-hint">点击格子切换可服务状态，绿色表示可服务</div>
                </div>
                <div class="form-group">
                    <label class="form-label">状态</label>
                    <select class="form-select" id="formStatus">
                        <option value="active" ${status === 'active' ? 'selected' : ''}>在岗</option>
                        <option value="inactive" ${status === 'inactive' ? 'selected' : ''}>离岗</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">备注</label>
                    <textarea class="form-textarea" id="formRemark" placeholder="请输入备注信息">${remark}</textarea>
                </div>
            </form>
        `;
    }

    function toggleSkill(skill) {
        const container = document.getElementById('skillTagsContainer');
        const btn = document.getElementById('skillBtn_' + skill);
        const existingTags = container.querySelectorAll('.skill-tag');
        
        let hasSkill = false;
        existingTags.forEach(tag => {
            if (tag.textContent.replace('×', '').trim() === skill) {
                hasSkill = true;
            }
        });

        if (hasSkill) {
            existingTags.forEach(tag => {
                if (tag.textContent.replace('×', '').trim() === skill) {
                    tag.remove();
                }
            });
            btn.className = 'btn btn-sm btn-secondary';
        } else {
            const tag = document.createElement('span');
            tag.className = 'skill-tag';
            tag.innerHTML = `${skill}<span class="remove" onclick="VolunteerWindow.removeSkillTag(this, '${skill}')">&times;</span>`;
            container.appendChild(tag);
            btn.className = 'btn btn-sm btn-primary';
        }
    }

    function removeSkillTag(element, skill) {
        element.parentElement.remove();
        const btn = document.getElementById('skillBtn_' + skill);
        if (btn) {
            btn.className = 'btn btn-sm btn-secondary';
        }
    }

    function toggleTimeSlot(element) {
        element.classList.toggle('available');
        element.classList.toggle('unavailable');
    }

    function getFormData() {
        const name = document.getElementById('formName').value.trim();
        const phone = document.getElementById('formPhone').value.trim();
        
        if (!name) {
            App.showToast('请输入姓名', 'error');
            return null;
        }
        if (!phone) {
            App.showToast('请输入联系电话', 'error');
            return null;
        }

        const skillTags = document.querySelectorAll('#skillTagsContainer .skill-tag');
        const skills = [];
        skillTags.forEach(tag => {
            skills.push(tag.textContent.replace('×', '').trim());
        });

        const availableTimes = {};
        const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        const slots = ['上午', '下午', '晚上'];
        days.forEach(day => {
            availableTimes[day] = [];
            slots.forEach(slot => {
                const el = document.querySelector(`.time-slot[data-day="${day}"][data-slot="${slot}"]`);
                if (el && el.classList.contains('available')) {
                    availableTimes[day].push(slot);
                }
            });
        });

        return {
            name,
            phone,
            gender: document.getElementById('formGender').value,
            age: parseInt(document.getElementById('formAge').value) || 0,
            skills,
            status: document.getElementById('formStatus').value,
            availableTimes,
            remark: document.getElementById('formRemark').value.trim()
        };
    }

    function handleAddSubmit() {
        const data = getFormData();
        if (!data) return;

        AppData.addVolunteer(data);
        AppData.addActivityLog('志愿者', `添加志愿者 ${data.name}`);
        App.closeModal();
        App.showToast('志愿者添加成功', 'success');
        renderTable();
    }

    function handleEditSubmit(id) {
        const data = getFormData();
        if (!data) return;

        AppData.updateVolunteer(id, data);
        AppData.addActivityLog('志愿者', `更新志愿者 ${data.name} 信息`);
        App.closeModal();
        App.showToast('志愿者信息已更新', 'success');
        renderTable();
    }

    function showDetail(id) {
        const volunteer = AppData.getVolunteerById(id);
        if (!volunteer) return;

        const schedules = AppData.getSchedulesByVolunteer(id);
        const evaluations = AppData.getEvaluationsByVolunteer(id);
        const avgScore = AppData.getAverageScore(id);

        const content = `
            <div style="display: flex; gap: 24px; align-items: flex-start;">
                <div style="text-align: center;">
                    <div class="avatar avatar-lg" style="background: ${volunteer.avatarColor}; margin: 0 auto 12px;">
                        ${volunteer.name.charAt(0)}
                    </div>
                    <div style="font-size: 18px; font-weight: 600;">${volunteer.name}</div>
                    <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">
                        ${volunteer.gender} · ${volunteer.age}岁
                    </div>
                    <span class="tag ${volunteer.status === 'active' ? 'tag-success' : 'tag-default'}" style="margin-top: 8px;">
                        ${volunteer.status === 'active' ? '在岗' : '离岗'}
                    </span>
                </div>
                <div style="flex: 1;">
                    <div style="margin-bottom: 16px;">
                        <div style="font-weight: 600; margin-bottom: 8px;">基本信息</div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 13px;">
                            <div><span style="color: var(--text-muted);">电话：</span>${volunteer.phone}</div>
                            <div><span style="color: var(--text-muted);">加入时间：</span>${volunteer.joinDate}</div>
                            <div><span style="color: var(--text-muted);">累计时长：</span>${volunteer.totalHours}小时</div>
                            <div><span style="color: var(--text-muted);">服务次数：</span>${volunteer.serviceCount}次</div>
                        </div>
                    </div>
                    <div style="margin-bottom: 16px;">
                        <div style="font-weight: 600; margin-bottom: 8px;">技能标签</div>
                        <div class="skill-tags">
                            ${volunteer.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
                        </div>
                    </div>
                    <div style="margin-bottom: 16px;">
                        <div style="font-weight: 600; margin-bottom: 8px;">服务评价</div>
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div style="font-size: 24px; font-weight: 700; color: #f59e0b;">
                                ${avgScore.toFixed(1)}
                            </div>
                            <div>
                                <div style="color: #f59e0b;">${'★'.repeat(Math.round(avgScore))}${'☆'.repeat(5 - Math.round(avgScore))}</div>
                                <div style="font-size: 12px; color: var(--text-muted);">共 ${evaluations.length} 条评价</div>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div style="font-weight: 600; margin-bottom: 8px;">近期排班</div>
                        <div style="max-height: 150px; overflow-y: auto;">
                            ${schedules.length === 0 ? 
                                '<div style="font-size: 13px; color: var(--text-muted);">暂无排班记录</div>' :
                                schedules.slice(0, 5).map(s => `
                                    <div style="padding: 8px 0; border-bottom: 1px solid var(--border-light); font-size: 13px;">
                                        <div style="display: flex; justify-content: space-between;">
                                            <span>${AppData.POSITION_TYPES[s.type]?.name || s.type}</span>
                                            <span class="tag tag-${s.status === 'confirmed' ? 'success' : 'warning'}">
                                                ${s.status === 'confirmed' ? '已确认' : '待确认'}
                                            </span>
                                        </div>
                                        <div style="color: var(--text-muted); font-size: 12px; margin-top: 4px;">
                                            ${s.date} ${s.timeSlot}
                                        </div>
                                    </div>
                                `).join('')
                            }
                        </div>
                    </div>
                </div>
            </div>
        `;

        App.showModal('志愿者详情', content, [
            { text: '关闭', type: 'btn-secondary', onClick: App.closeModal },
            { text: '编辑', type: 'btn-primary', onClick: () => { App.closeModal(); showEditModal(id); } }
        ], { large: true });
    }

    function exportData() {
        const volunteers = getFilteredVolunteers();
        let csv = '姓名,性别,年龄,电话,技能,加入时间,累计时长,状态\n';
        
        volunteers.forEach(v => {
            csv += `${v.name},${v.gender},${v.age},${v.phone},"${v.skills.join('、')}",${v.joinDate},${v.totalHours},${v.status === 'active' ? '在岗' : '离岗'}\n`;
        });

        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `志愿者名单_${AppData.getCurrentDate()}.csv`;
        link.click();
        
        App.showToast('导出成功', 'success');
    }

    return {
        render,
        init,
        handleSearch,
        handleStatusFilter,
        handleSkillFilter,
        goToPage,
        showAddModal,
        showEditModal,
        showDetail,
        toggleSkill,
        removeSkillTag,
        toggleTimeSlot,
        exportData
    };
})();

App.registerWindow('volunteer', VolunteerWindow);
