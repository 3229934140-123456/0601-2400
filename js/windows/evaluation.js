const EvaluationWindow = (function() {
    let currentTab = 'all';
    let volunteerFilter = 'all';
    let typeFilter = 'all';

    function render() {
        return `
            <div class="window active" id="evaluationWindow">
                <div class="window-header">
                    <div>
                        <div class="window-title">服务评价</div>
                        <div class="window-subtitle">收集观众评价、管理服务质量</div>
                    </div>
                    <div class="window-actions">
                        <button class="btn btn-secondary" onclick="EvaluationWindow.exportEvaluation()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="7 10 12 15 17 10"/>
                                <line x1="12" y1="15" x2="12" y2="3"/>
                            </svg>
                            导出评价
                        </button>
                        <button class="btn btn-primary" onclick="EvaluationWindow.showAddModal()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"/>
                                <line x1="5" y1="12" x2="19" y2="12"/>
                            </svg>
                            录入评价
                        </button>
                    </div>
                </div>
                <div class="window-body">
                    <div class="card-grid" style="margin-bottom: 20px;">
                        ${renderStatCards()}
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 20px;">
                        <div class="card">
                            <div style="font-weight: 600; margin-bottom: 16px;">评分分布</div>
                            ${renderRatingDistribution()}
                        </div>
                        <div class="card">
                            <div style="font-weight: 600; margin-bottom: 16px;">志愿者评分排行</div>
                            ${renderTopVolunteers()}
                        </div>
                    </div>

                    <div style="margin-top: 24px;">
                        <div class="tabs" id="evaluationTabs">
                            <div class="tab-item active" data-tab="all" onclick="EvaluationWindow.switchTab('all')">全部评价</div>
                            <div class="tab-item" data-tab="5" onclick="EvaluationWindow.switchTab('5')">5星</div>
                            <div class="tab-item" data-tab="4" onclick="EvaluationWindow.switchTab('4')">4星</div>
                            <div class="tab-item" data-tab="3" onclick="EvaluationWindow.switchTab('3')">3星及以下</div>
                        </div>

                        <div class="toolbar">
                            <div class="toolbar-left">
                                <select class="filter-select" id="volunteerFilter" onchange="EvaluationWindow.handleVolunteerFilter(this.value)">
                                    <option value="all">全部志愿者</option>
                                    ${AppData.getVolunteers().map(v => `<option value="${v.id}">${v.name}</option>`).join('')}
                                </select>
                                <select class="filter-select" id="typeFilter" onchange="EvaluationWindow.handleTypeFilter(this.value)">
                                    <option value="all">全部服务类型</option>
                                    <option value="讲解">讲解</option>
                                    <option value="检票">检票</option>
                                    <option value="秩序维护">秩序维护</option>
                                    <option value="活动协助">活动协助</option>
                                </select>
                            </div>
                            <div class="toolbar-right">
                                <span style="font-size: 13px; color: var(--text-secondary);" id="evalCount">共 0 条评价</span>
                            </div>
                        </div>

                        <div id="evaluationList">
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderStatCards() {
        const evaluations = AppData.getEvaluations();
        const total = evaluations.length;
        const avgScore = total > 0 ? (evaluations.reduce((sum, e) => sum + e.score, 0) / total).toFixed(1) : '0.0';
        const fiveStar = evaluations.filter(e => e.score === 5).length;
        const fiveStarRate = total > 0 ? ((fiveStar / total) * 100).toFixed(0) : 0;

        const cards = [
            { label: '评价总数', value: total, color: '#3b82f6', icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
            { label: '平均评分', value: avgScore + '分', color: '#f59e0b', icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
            { label: '5星好评率', value: fiveStarRate + '%', color: '#10b981', icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
            { label: '志愿者数', value: new Set(evaluations.map(e => e.volunteerId)).size, color: '#8b5cf6', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' }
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

    function renderRatingDistribution() {
        const evaluations = AppData.getEvaluations();
        const distribution = [0, 0, 0, 0, 0];
        const total = evaluations.length;
        
        evaluations.forEach(e => {
            if (e.score >= 1 && e.score <= 5) {
                distribution[e.score - 1]++;
            }
        });

        let html = '<div style="display: flex; flex-direction: column; gap: 12px;">';
        for (let i = 5; i >= 1; i--) {
            const count = distribution[i - 1];
            const percentage = total > 0 ? (count / total) * 100 : 0;
            html += `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div style="width: 40px; font-size: 13px; color: var(--text-secondary);">${i}星</div>
                    <div style="flex: 1; height: 8px; background: var(--bg-hover); border-radius: 4px; overflow: hidden;">
                        <div style="width: ${percentage}%; height: 100%; background: #f59e0b; border-radius: 4px; transition: width 0.3s ease;"></div>
                    </div>
                    <div style="width: 40px; text-align: right; font-size: 13px; color: var(--text-secondary);">${count}</div>
                </div>
            `;
        }
        html += '</div>';
        return html;
    }

    function renderTopVolunteers() {
        const topVolunteers = AppData.getExcellentVolunteers(5);
        
        if (topVolunteers.length === 0) {
            return '<div style="font-size: 13px; color: var(--text-muted); text-align: center; padding: 20px;">暂无评价数据</div>';
        }

        let html = '<div style="display: flex; flex-direction: column; gap: 12px;">';
        topVolunteers.forEach((v, index) => {
            const avgScore = AppData.getAverageScore(v.id);
            const evalCount = AppData.getEvaluationsByVolunteer(v.id).length;
            
            html += `
                <div style="display: flex; align-items: center; gap: 12px; padding: 8px; border-radius: 8px; background: var(--bg-tertiary);">
                    <div style="width: 24px; height: 24px; border-radius: 50%; background: ${index === 0 ? '#f59e0b' : index === 1 ? '#94a3b8' : index === 2 ? '#cd7f32' : 'var(--bg-hover)'}; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; color: white;">
                        ${index + 1}
                    </div>
                    <div class="avatar avatar-sm" style="background: ${v.avatarColor};">${v.name.charAt(0)}</div>
                    <div style="flex: 1;">
                        <div style="font-size: 13px; font-weight: 500;">${v.name}</div>
                        <div style="font-size: 11px; color: var(--text-muted);">${evalCount}条评价</div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 16px; font-weight: bold; color: #f59e0b;">${avgScore.toFixed(1)}</div>
                        <div style="font-size: 11px; color: #f59e0b;">${'★'.repeat(Math.round(avgScore))}</div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        return html;
    }

    function init() {
        currentTab = 'all';
        volunteerFilter = 'all';
        typeFilter = 'all';
        renderEvaluations();
    }

    function switchTab(tab) {
        currentTab = tab;
        document.querySelectorAll('#evaluationTabs .tab-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.tab === tab) {
                item.classList.add('active');
            }
        });
        renderEvaluations();
    }

    function handleVolunteerFilter(value) {
        volunteerFilter = value;
        renderEvaluations();
    }

    function handleTypeFilter(value) {
        typeFilter = value;
        renderEvaluations();
    }

    function getFilteredEvaluations() {
        let evaluations = AppData.getEvaluations();
        
        if (currentTab !== 'all') {
            const score = parseInt(currentTab);
            if (score === 3) {
                evaluations = evaluations.filter(e => e.score <= 3);
            } else {
                evaluations = evaluations.filter(e => e.score === score);
            }
        }
        
        if (volunteerFilter !== 'all') {
            evaluations = evaluations.filter(e => e.volunteerId === volunteerFilter);
        }
        
        if (typeFilter !== 'all') {
            evaluations = evaluations.filter(e => e.serviceType === typeFilter);
        }
        
        evaluations.sort((a, b) => new Date(b.date) - new Date(a.date));
        return evaluations;
    }

    function renderEvaluations() {
        const evaluations = getFilteredEvaluations();
        const container = document.getElementById('evaluationList');
        
        document.getElementById('evalCount').textContent = `共 ${evaluations.length} 条评价`;

        if (evaluations.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                    <p>暂无评价记录</p>
                </div>
            `;
            return;
        }

        container.innerHTML = evaluations.map(e => renderEvaluationCard(e)).join('');
    }

    function renderEvaluationCard(evaluation) {
        const volunteer = AppData.getVolunteerById(evaluation.volunteerId);
        const stars = '★'.repeat(evaluation.score) + '☆'.repeat(5 - evaluation.score);
        
        const typeColors = {
            '讲解': 'primary',
            '检票': 'success',
            '秩序维护': 'warning',
            '活动协助': 'info'
        };
        const typeColor = typeColors[evaluation.serviceType] || 'default';

        return `
            <div class="card" style="margin-bottom: 12px;">
                <div style="display: flex; gap: 16px;">
                    <div style="text-align: center;">
                        <div class="avatar" style="background: ${volunteer?.avatarColor || '#ccc'}; margin: 0 auto 8px;">
                            ${volunteer?.name.charAt(0) || '?'}
                        </div>
                        <div style="font-size: 13px; font-weight: 500;">${volunteer?.name || '未知'}</div>
                        <span class="tag tag-${typeColor}" style="margin-top: 4px;">${evaluation.serviceType || '-'}</span>
                    </div>
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                            <div style="color: #f59e0b; font-size: 18px;">${stars}</div>
                            <div style="font-size: 12px; color: var(--text-muted);">${evaluation.date}</div>
                        </div>
                        <div style="font-size: 14px; line-height: 1.6; color: var(--text-primary);">${evaluation.comment}</div>
                        <div style="margin-top: 8px; font-size: 12px; color: var(--text-muted);">
                            评价人：${evaluation.visitorName || '匿名观众'}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function showAddModal() {
        const volunteers = AppData.getVolunteers().filter(v => v.status === 'active');
        
        const content = `
            <form id="evaluationForm">
                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label">志愿者 <span class="required">*</span></label>
                        <select class="form-select" id="evalVolunteer">
                            ${volunteers.map(v => `<option value="${v.id}">${v.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">服务类型 <span class="required">*</span></label>
                        <select class="form-select" id="evalServiceType">
                            <option value="讲解">讲解</option>
                            <option value="检票">检票</option>
                            <option value="秩序维护">秩序维护</option>
                            <option value="活动协助">活动协助</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">评分 <span class="required">*</span></label>
                    <div class="star-rating" id="starRating">
                        ${[1, 2, 3, 4, 5].map(i => `
                            <span class="star ${i <= 5 ? '' : ''}" data-score="${i}" onclick="EvaluationWindow.setScore(${i})">★</span>
                        `).join('')}
                    </div>
                    <input type="hidden" id="evalScore" value="5">
                </div>
                <div class="form-group">
                    <label class="form-label">评价内容</label>
                    <textarea class="form-textarea" id="evalComment" placeholder="请输入评价内容"></textarea>
                </div>
                <div class="form-group">
                    <label class="form-label">评价人</label>
                    <input type="text" class="form-input" id="evalVisitor" placeholder="请输入评价人姓名（选填）">
                </div>
            </form>
        `;

        App.showModal('录入评价', content, [
            { text: '取消', type: 'btn-secondary', onClick: App.closeModal },
            { text: '提交', type: 'btn-primary', onClick: handleAddSubmit }
        ], { onOpen: () => setScore(5) });
    }

    function setScore(score) {
        document.getElementById('evalScore').value = score;
        const stars = document.querySelectorAll('#starRating .star');
        stars.forEach((star, index) => {
            if (index < score) {
                star.classList.add('filled');
            } else {
                star.classList.remove('filled');
            }
        });
    }

    function handleAddSubmit() {
        const volunteerId = document.getElementById('evalVolunteer').value;
        const serviceType = document.getElementById('evalServiceType').value;
        const score = parseInt(document.getElementById('evalScore').value) || 0;
        const comment = document.getElementById('evalComment').value.trim();
        const visitorName = document.getElementById('evalVisitor').value.trim();

        if (!volunteerId || score === 0) {
            App.showToast('请选择志愿者并评分', 'error');
            return;
        }

        const evaluation = {
            volunteerId,
            serviceType,
            score,
            comment,
            visitorName: visitorName || '匿名观众',
            date: AppData.getCurrentDate()
        };

        AppData.addEvaluation(evaluation);
        
        const volunteer = AppData.getVolunteerById(volunteerId);
        AppData.addActivityLog('评价', `收到${volunteer?.name || '志愿者'}的${score}星评价`);
        
        App.closeModal();
        App.showToast('评价录入成功', 'success');
        renderEvaluations();
    }

    function exportEvaluation() {
        const evaluations = getFilteredEvaluations();
        let csv = '志愿者,服务类型,评分,评价内容,评价人,日期\n';
        
        evaluations.forEach(e => {
            const volunteer = AppData.getVolunteerById(e.volunteerId);
            csv += `"${volunteer?.name || '未知'}","${e.serviceType || ''}",${e.score},"${e.comment || ''}","${e.visitorName || ''}","${e.date}"\n`;
        });

        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `服务评价_${AppData.getCurrentDate()}.csv`;
        link.click();
        
        App.showToast('导出成功', 'success');
    }

    return {
        render,
        init,
        switchTab,
        handleVolunteerFilter,
        handleTypeFilter,
        showAddModal,
        setScore,
        exportEvaluation
    };
})();

App.registerWindow('evaluation', EvaluationWindow);
