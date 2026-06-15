const ReportWindow = (function() {
    let currentTab = 'overview';
    let selectedYear = new Date().getFullYear();
    let selectedMonth = new Date().getMonth();

    function render() {
        return `
            <div class="window active" id="reportWindow">
                <div class="window-header">
                    <div>
                        <div class="window-title">统计报表</div>
                        <div class="window-subtitle">数据统计、优秀志愿者、证书生成</div>
                    </div>
                    <div class="window-actions">
                        <button class="btn btn-secondary" onclick="ReportWindow.exportMonthlyReport()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="7 10 12 15 17 10"/>
                                <line x1="12" y1="15" x2="12" y2="3"/>
                            </svg>
                            导出月度报表
                        </button>
                    </div>
                </div>
                <div class="window-body">
                    <div class="tabs" id="reportTabs">
                        <div class="tab-item active" data-tab="overview" onclick="ReportWindow.switchTab('overview')">数据概览</div>
                        <div class="tab-item" data-tab="excellent" onclick="ReportWindow.switchTab('excellent')">优秀志愿者</div>
                        <div class="tab-item" data-tab="certificate" onclick="ReportWindow.switchTab('certificate')">证书生成</div>
                        <div class="tab-item" data-tab="shortage" onclick="ReportWindow.switchTab('shortage')">缺岗预警</div>
                        <div class="tab-item" data-tab="archive" onclick="ReportWindow.switchTab('archive')">活动归档</div>
                    </div>

                    <div class="tab-content active" id="tabOverview">
                        ${renderOverview()}
                    </div>
                    <div class="tab-content" id="tabExcellent">
                        ${renderExcellent()}
                    </div>
                    <div class="tab-content" id="tabCertificate">
                        ${renderCertificate()}
                    </div>
                    <div class="tab-content" id="tabShortage">
                        ${renderShortage()}
                    </div>
                    <div class="tab-content" id="tabArchive">
                        ${renderArchive()}
                    </div>
                </div>
            </div>
        `;
    }

    function init() {
        currentTab = 'overview';
        selectedYear = new Date().getFullYear();
        selectedMonth = new Date().getMonth();
    }

    function switchTab(tab) {
        currentTab = tab;
        document.querySelectorAll('#reportTabs .tab-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.tab === tab) {
                item.classList.add('active');
            }
        });

        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById('tab' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.add('active');
    }

    function renderOverview() {
        const stats = AppData.getStats();
        const report = AppData.generateMonthlyReport(selectedYear, selectedMonth);

        return `
            <div class="card-grid" style="margin-bottom: 24px;">
                <div class="stat-card">
                    <div class="stat-icon" style="background: #3b82f6;">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                            <circle cx="9" cy="7" r="4"/>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                        </svg>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${stats.totalVolunteers}</div>
                        <div class="stat-label">志愿者总数</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: #10b981;">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                            <line x1="16" y1="2" x2="16" y2="6"/>
                            <line x1="8" y1="2" x2="8" y2="6"/>
                            <line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${stats.monthSchedules}</div>
                        <div class="stat-label">本月排班</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: #f59e0b;">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"/>
                            <polyline points="12 6 12 12 16 14"/>
                        </svg>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${stats.totalHours}h</div>
                        <div class="stat-label">累计服务时长</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: #8b5cf6;">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                        </svg>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${stats.evaluations}</div>
                        <div class="stat-label">服务评价</div>
                    </div>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px;">
                <div class="card">
                    <div style="font-weight: 600; margin-bottom: 16px;">月度服务时长趋势</div>
                    <div class="bar-chart">
                        ${renderMonthChart()}
                    </div>
                </div>
                <div class="card">
                    <div style="font-weight: 600; margin-bottom: 16px;">岗位类型分布</div>
                    <div style="display: flex; align-items: center; gap: 32px;">
                        ${renderPositionPie()}
                    </div>
                </div>
            </div>

            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <div style="font-weight: 600;">月度统计</div>
                    <div style="display: flex; gap: 8px;">
                        <select class="filter-select" onchange="ReportWindow.changeMonth(this.value)">
                            ${generateMonthOptions()}
                        </select>
                    </div>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>志愿者</th>
                            <th>服务次数</th>
                            <th>服务时长</th>
                            <th>准时</th>
                            <th>迟到</th>
                            <th>缺勤</th>
                            <th>平均评分</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${report.volunteerStats.length === 0 ? 
                            '<tr><td colspan="7" class="text-center" style="padding: 40px; color: var(--text-muted);">暂无数据</td></tr>' :
                            report.volunteerStats.map(v => `
                                <tr>
                                    <td>
                                        <div style="display: flex; align-items: center; gap: 10px;">
                                            <div class="avatar avatar-sm" style="background: ${getVolunteerColor(v.name)};">${v.name.charAt(0)}</div>
                                            <span>${v.name}</span>
                                        </div>
                                    </td>
                                    <td>${v.totalShifts}次</td>
                                    <td>${v.totalHours.toFixed(1)}h</td>
                                    <td>${v.onTimeCount}</td>
                                    <td>${v.lateCount}</td>
                                    <td>${v.absentCount}</td>
                                    <td>
                                        <span style="color: #f59e0b;">${v.avgScore > 0 ? v.avgScore.toFixed(1) + ' ★' : '-'}</span>
                                    </td>
                                </tr>
                            `).join('')
                        }
                    </tbody>
                </table>
            </div>
        `;
    }

    function getVolunteerColor(name) {
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    }

    function renderMonthChart() {
        const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        const data = [45, 52, 38, 65, 72, 58, 49, 63, 78, 85, 92, 78];
        const max = Math.max(...data);

        let html = '';
        months.forEach((month, index) => {
            const height = (data[index] / max) * 100;
            html += `
                <div class="bar-item">
                    <div class="bar" style="height: ${height}%;">
                        <span class="bar-value">${data[index]}h</span>
                    </div>
                    <div class="bar-label">${month}</div>
                </div>
            `;
        });
        return html;
    }

    function renderPositionPie() {
        const positions = AppData.getPositions().filter(p => p.status === 'published');
        const typeCounts = { guide: 0, ticket: 0, order: 0, activity: 0 };
        positions.forEach(p => {
            if (typeCounts[p.type] !== undefined) {
                typeCounts[p.type]++;
            }
        });

        const total = positions.length || 1;
        const typeNames = { guide: '讲解', ticket: '检票', order: '秩序维护', activity: '活动协助' };
        const typeColors = { guide: '#3b82f6', ticket: '#10b981', order: '#f59e0b', activity: '#8b5cf6' };

        let legendHtml = '<div class="pie-legend">';
        Object.keys(typeNames).forEach(type => {
            const count = typeCounts[type];
            const percentage = ((count / total) * 100).toFixed(0);
            legendHtml += `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${typeColors[type]};"></div>
                    <span>${typeNames[type]} (${count}) - ${percentage}%</span>
                </div>
            `;
        });
        legendHtml += '</div>';

        const pieHtml = `
            <div class="pie-chart" style="background: conic-gradient(
                #3b82f6 0deg ${(typeCounts.guide / total) * 360}deg,
                #10b981 ${(typeCounts.guide / total) * 360}deg ${((typeCounts.guide + typeCounts.ticket) / total) * 360}deg,
                #f59e0b ${((typeCounts.guide + typeCounts.ticket) / total) * 360}deg ${((typeCounts.guide + typeCounts.ticket + typeCounts.order) / total) * 360}deg,
                #8b5cf6 ${((typeCounts.guide + typeCounts.ticket + typeCounts.order) / total) * 360}deg 360deg
            );">
                <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                    <div style="text-align: center;">
                        <div style="font-size: 20px; font-weight: bold;">${total}</div>
                        <div style="font-size: 12px; color: var(--text-muted);">岗位</div>
                    </div>
                </div>
            </div>
        `;

        return pieHtml + legendHtml;
    }

    function generateMonthOptions() {
        const months = [];
        for (let i = 0; i < 12; i++) {
            const selected = i === selectedMonth ? 'selected' : '';
            months.push(`<option value="${i}" ${selected}>${selectedYear}年${i + 1}月</option>`);
        }
        return months.join('');
    }

    function changeMonth(month) {
        selectedMonth = parseInt(month);
        document.getElementById('tabOverview').innerHTML = renderOverview();
    }

    function renderExcellent() {
        const excellentVolunteers = AppData.getExcellentVolunteers(10);

        return `
            <div class="card" style="margin-bottom: 20px;">
                <div style="font-weight: 600; margin-bottom: 12px;">评选标准</div>
                <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.8;">
                    • 累计服务时长排名靠前<br>
                    • 平均评分4.5分以上<br>
                    • 出勤率90%以上<br>
                    • 无重大违纪记录
                </div>
            </div>

            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <div style="font-weight: 600;">优秀志愿者榜单</div>
                    <button class="btn btn-sm btn-primary" onclick="ReportWindow.generateExcellentCertificates()">生成证书</button>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th style="width: 60px;">排名</th>
                            <th>志愿者</th>
                            <th>技能</th>
                            <th>累计服务</th>
                            <th>服务次数</th>
                            <th>平均评分</th>
                            <th>加入时间</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${excellentVolunteers.length === 0 ? 
                            '<tr><td colspan="7" class="text-center" style="padding: 40px; color: var(--text-muted);">暂无数据</td></tr>' :
                            excellentVolunteers.map((v, index) => {
                                const avgScore = AppData.getAverageScore(v.id);
                                const rankColors = ['#f59e0b', '#94a3b8', '#cd7f32'];
                                const rankColor = index < 3 ? rankColors[index] : 'var(--text-muted)';
                                return `
                                    <tr>
                                        <td>
                                            <span style="display: inline-block; width: 24px; height: 24px; line-height: 24px; text-align: center; border-radius: 50%; background: ${rankColor}; color: white; font-size: 12px; font-weight: bold;">
                                                ${index + 1}
                                            </span>
                                        </td>
                                        <td>
                                            <div style="display: flex; align-items: center; gap: 10px;">
                                                <div class="avatar" style="background: ${v.avatarColor};">${v.name.charAt(0)}</div>
                                                <div>
                                                    <div style="font-weight: 500;">${v.name}</div>
                                                    <div style="font-size: 12px; color: var(--text-muted);">${v.gender} · ${v.age}岁</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div class="skill-tags" style="margin: 0;">
                                                ${v.skills.slice(0, 3).map(s => `<span class="skill-tag">${s}</span>`).join('')}
                                                ${v.skills.length > 3 ? `<span style="font-size: 11px; color: var(--text-muted);">+${v.skills.length - 3}</span>` : ''}
                                            </div>
                                        </td>
                                        <td style="font-weight: 600;">${v.totalHours}小时</td>
                                        <td>${v.serviceCount}次</td>
                                        <td>
                                            <span style="color: #f59e0b; font-weight: 500;">
                                                ${avgScore > 0 ? avgScore.toFixed(1) + ' ★' : '-'}
                                            </span>
                                        </td>
                                        <td>${v.joinDate}</td>
                                    </tr>
                                `;
                            }).join('')
                        }
                    </tbody>
                </table>
            </div>
        `;
    }

    function renderCertificate() {
        const volunteers = AppData.getExcellentVolunteers(10);
        const selectedVolunteer = volunteers[0];

        return `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                <div class="card">
                    <div style="font-weight: 600; margin-bottom: 16px;">证书设置</div>
                    <div class="form-group">
                        <label class="form-label">选择志愿者</label>
                        <select class="form-select" id="certVolunteer" onchange="ReportWindow.previewCertificate()">
                            ${volunteers.map(v => `<option value="${v.id}">${v.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">证书类型</label>
                        <select class="form-select" id="certType">
                            <option value="excellent">优秀志愿者证书</option>
                            <option value="service">志愿服务证明</option>
                            <option value="training">培训结业证书</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">服务时长</label>
                        <input type="text" class="form-input" id="certHours" value="100" placeholder="请输入服务时长">
                    </div>
                    <div class="form-group">
                        <label class="form-label">颁发日期</label>
                        <input type="date" class="form-input" id="certDate" value="${AppData.getCurrentDate()}">
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn btn-primary" style="flex: 1;" onclick="ReportWindow.downloadCertificate()">
                            下载证书
                        </button>
                        <button class="btn btn-secondary" style="flex: 1;" onclick="ReportWindow.printCertificate()">
                            打印
                        </button>
                    </div>
                </div>
                <div>
                    <div style="font-weight: 600; margin-bottom: 16px;">证书预览</div>
                    <div class="certificate-preview" id="certPreview">
                        <div class="certificate-title">志愿服务证书</div>
                        <div class="certificate-subtitle">VOLUNTEER SERVICE CERTIFICATE</div>
                        <div style="font-size: 14px; color: #92400e;">兹证明</div>
                        <div class="certificate-name" id="certName">${selectedVolunteer?.name || '志愿者'}</div>
                        <div class="certificate-content">
                            积极参与数字文化馆志愿服务工作，<br>
                            累计服务时长达到 <strong id="certHoursText">100</strong> 小时，<br>
                            表现优秀，特此证明。
                        </div>
                        <div class="certificate-footer">
                            数字文化馆<br>
                            <span id="certDateText">${AppData.getCurrentDate()}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function previewCertificate() {
        const volunteerId = document.getElementById('certVolunteer').value;
        const volunteer = AppData.getVolunteerById(volunteerId);
        const hours = document.getElementById('certHours').value;
        const date = document.getElementById('certDate').value;

        if (volunteer) {
            document.getElementById('certName').textContent = volunteer.name;
        }
        document.getElementById('certHoursText').textContent = hours;
        document.getElementById('certDateText').textContent = date;
    }

    function generateExcellentCertificates() {
        App.showToast('优秀志愿者证书已生成', 'success');
    }

    function downloadCertificate() {
        App.showToast('证书下载中...', 'info');
        setTimeout(() => {
            App.showToast('证书下载成功', 'success');
        }, 1000);
    }

    function printCertificate() {
        App.showToast('正在准备打印...', 'info');
    }

    function renderShortage() {
        const warnings = AppData.getShortageWarning();

        return `
            <div class="card" style="margin-bottom: 20px; background: #fef3c7; border-color: #fcd34d;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 24px; height: 24px; color: #92400e;">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                        <line x1="12" y1="9" x2="12" y2="13"/>
                        <line x1="12" y1="17" x2="12.01" y2="17"/>
                    </svg>
                    <span style="font-weight: 600; color: #92400e;">缺岗预警提醒</span>
                </div>
                <div style="font-size: 13px; color: #b45309; line-height: 1.6;">
                    未来7天内共有 <strong>${warnings.length}</strong> 个岗位存在人员缺口，请及时安排志愿者补充。
                </div>
            </div>

            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <div style="font-weight: 600;">缺岗明细</div>
                    <button class="btn btn-sm btn-primary" onclick="ReportWindow.goToSchedule()">前去排班</button>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>日期</th>
                            <th>岗位名称</th>
                            <th>岗位类型</th>
                            <th>时段</th>
                            <th>需求人数</th>
                            <th>已安排</th>
                            <th>缺口</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${warnings.length === 0 ? 
                            '<tr><td colspan="8" class="text-center" style="padding: 40px; color: var(--text-muted);">暂无缺岗预警 ✓</td></tr>' :
                            warnings.map(w => {
                                const typeMap = { guide: '讲解', ticket: '检票', order: '秩序维护', activity: '活动协助' };
                                const typeColors = { guide: 'primary', ticket: 'success', order: 'warning', activity: 'info' };
                                return `
                                    <tr>
                                        <td style="font-weight: 500;">${w.date}</td>
                                        <td>${w.position}</td>
                                        <td><span class="tag tag-${typeColors[w.type] || 'default'}">${typeMap[w.type] || w.type}</span></td>
                                        <td>${w.timeSlot}</td>
                                        <td>${w.required}人</td>
                                        <td>${w.assigned}人</td>
                                        <td><span style="color: var(--danger-color); font-weight: 600;">缺 ${w.shortage} 人</span></td>
                                        <td>
                                            <button class="btn btn-sm btn-primary" onclick="ReportWindow.goToSchedule()">安排</button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')
                        }
                    </tbody>
                </table>
            </div>
        `;
    }

    function goToSchedule() {
        App.switchWindow('schedule');
    }

    function renderArchive() {
        const positions = AppData.getPositions().filter(p => p.status === 'archived');
        const today = new Date(AppData.getCurrentDate());
        const completedPositions = AppData.getPositions().filter(p => 
            p.status === 'published' && new Date(p.date) < today
        );

        return `
            <div class="card" style="margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <div style="font-weight: 600; margin-bottom: 4px;">待归档活动</div>
                        <div style="font-size: 13px; color: var(--text-secondary);">
                            有 ${completedPositions.length} 个已结束的活动待归档
                        </div>
                    </div>
                    <button class="btn btn-primary" onclick="ReportWindow.archiveAllCompleted()">
                        一键归档
                    </button>
                </div>
            </div>

            <div class="tabs" style="margin-bottom: 16px;">
                <div class="tab-item active">已归档活动</div>
            </div>

            <div class="card-grid" id="archiveGrid">
                ${positions.length === 0 ? 
                    '<div class="empty-state" style="grid-column: 1/-1;"><p>暂无已归档的活动</p></div>' :
                    positions.map(p => {
                        const typeInfo = AppData.POSITION_TYPES[p.type] || {};
                        const typeColors = { guide: '#dbeafe', ticket: '#d1fae5', order: '#fef3c7', activity: '#ede9fe' };
                        return `
                            <div class="card">
                                <div class="card-header">
                                    <div class="card-title" style="font-size: 15px;">${p.name}</div>
                                    <span class="tag tag-default">已归档</span>
                                </div>
                                <div class="card-content">
                                    <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">
                                        📅 ${p.date} · ${p.timeSlot}
                                    </div>
                                    <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">
                                        📍 ${typeInfo.name || p.type}岗位
                                    </div>
                                    <div style="font-size: 12px; color: var(--text-muted); line-height: 1.5;">
                                        ${p.description}
                                    </div>
                                    <div style="margin-top: 12px; display: flex; gap: 8px;">
                                        <button class="btn btn-sm btn-secondary" style="flex: 1;" onclick="ReportWindow.viewArchiveDetail('${p.id}')">详情</button>
                                        <button class="btn btn-sm btn-secondary" onclick="ReportWindow.unarchive('${p.id}')">恢复</button>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('')
                }
            </div>
        `;
    }

    function archiveAllCompleted() {
        const positions = AppData.getPositions();
        const today = new Date(AppData.getCurrentDate());
        let count = 0;

        positions.forEach(p => {
            if (p.status === 'published' && new Date(p.date) < today) {
                AppData.archiveActivity(p.id);
                count++;
            }
        });

        if (count > 0) {
            AppData.addActivityLog('归档', `批量归档了 ${count} 个活动`);
            App.showToast(`成功归档 ${count} 个活动`, 'success');
            App.updateWarningPanel();
        } else {
            App.showToast('没有需要归档的活动', 'info');
        }

        document.getElementById('tabArchive').innerHTML = renderArchive();
    }

    function viewArchiveDetail(id) {
        const position = AppData.getPositionById(id);
        if (!position) return;

        const schedules = AppData.getSchedules().filter(s => s.positionId === id);
        const typeInfo = AppData.POSITION_TYPES[position.type] || {};

        const content = `
            <div>
                <div style="margin-bottom: 16px;">
                    <div style="font-size: 18px; font-weight: 600; margin-bottom: 8px;">${position.name}</div>
                    <span class="tag tag-default">已归档</span>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                    <div>
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">活动日期</div>
                        <div style="font-weight: 500;">${position.date}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">服务时段</div>
                        <div style="font-weight: 500;">${position.timeSlot}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">岗位类型</div>
                        <div style="font-weight: 500;">${typeInfo.name || position.type}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">参与人数</div>
                        <div style="font-weight: 500;">${schedules.length}人</div>
                    </div>
                </div>
                <div style="margin-bottom: 20px;">
                    <div style="font-weight: 600; margin-bottom: 8px;">参与志愿者</div>
                    <div style="max-height: 200px; overflow-y: auto;">
                        ${schedules.length === 0 ? 
                            '<div style="font-size: 13px; color: var(--text-muted);">暂无参与记录</div>' :
                            schedules.map(s => {
                                const v = AppData.getVolunteerById(s.volunteerId);
                                return v ? `
                                    <div style="display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--border-light);">
                                        <div class="avatar avatar-sm" style="background: ${v.avatarColor};">${v.name.charAt(0)}</div>
                                        <span style="font-size: 13px;">${v.name}</span>
                                    </div>
                                ` : '';
                            }).join('')
                        }
                    </div>
                </div>
                <div>
                    <div style="font-weight: 600; margin-bottom: 8px;">活动描述</div>
                    <div style="font-size: 14px; color: var(--text-secondary); line-height: 1.6;">
                        ${position.description || '暂无描述'}
                    </div>
                </div>
            </div>
        `;

        App.showModal('归档活动详情', content, [
            { text: '关闭', type: 'btn-secondary', onClick: App.closeModal }
        ], { large: true });
    }

    function unarchive(id) {
        const position = AppData.getPositionById(id);
        if (!position) return;

        AppData.updatePosition(id, { status: 'published' });
        AppData.addActivityLog('归档', `恢复活动: ${position.name}`);
        App.showToast('活动已恢复', 'success');
        document.getElementById('tabArchive').innerHTML = renderArchive();
        App.updateWarningPanel();
    }

    function exportMonthlyReport() {
        const report = AppData.generateMonthlyReport(selectedYear, selectedMonth);
        
        let csv = '数字文化馆志愿者月度报表\n';
        csv += `${selectedYear}年${selectedMonth + 1}月\n\n`;
        csv += `总排班数,${report.totalShifts}\n`;
        csv += `总签到数,${report.totalCheckins}\n`;
        csv += `总评价数,${report.totalEvaluations}\n\n`;
        
        csv += '志愿者服务统计\n';
        csv += '姓名,服务次数,服务时长,准时次数,迟到次数,缺勤次数,平均评分\n';
        report.volunteerStats.forEach(v => {
            csv += `"${v.name}",${v.totalShifts},${v.totalHours.toFixed(1)},${v.onTimeCount},${v.lateCount},${v.absentCount},${v.avgScore.toFixed(1)}\n`;
        });

        csv += '\n岗位类型统计\n';
        csv += '岗位类型,排班次数\n';
        report.positionStats.forEach(p => {
            csv += `"${p.name}",${p.count}\n`;
        });

        const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `月度报表_${selectedYear}年${selectedMonth + 1}月.csv`;
        link.click();
        
        App.showToast('月度报表导出成功', 'success');
    }

    return {
        render,
        init,
        switchTab,
        changeMonth,
        previewCertificate,
        generateExcellentCertificates,
        downloadCertificate,
        printCertificate,
        goToSchedule,
        archiveAllCompleted,
        viewArchiveDetail,
        unarchive,
        exportMonthlyReport
    };
})();

App.registerWindow('report', ReportWindow);
