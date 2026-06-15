const AppData = (function() {
    const SKILLS = ['讲解', '检票', '秩序维护', '活动协助', '摄影', '文案', '外语', '手语', '急救', '电脑操作'];
    
    const POSITION_TYPES = {
        guide: { name: '讲解', color: 'blue' },
        ticket: { name: '检票', color: 'green' },
        order: { name: '秩序维护', color: 'yellow' },
        activity: { name: '活动协助', color: 'purple' }
    };

    const AVATAR_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];

    let volunteers = [];
    let positions = [];
    let schedules = [];
    let checkins = [];
    let trainings = [];
    let evaluations = [];
    let activityLogs = [];

    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    }

    function getAvatarColor(name) {
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
    }

    function initMockData() {
        const volunteerNames = [
            { name: '张明远', phone: '13800138001', skills: ['讲解', '急救'], status: 'active' },
            { name: '李思琪', phone: '13800138002', skills: ['讲解', '外语', '电脑操作'], status: 'active' },
            { name: '王浩然', phone: '13800138003', skills: ['检票', '秩序维护'], status: 'active' },
            { name: '刘雨萱', phone: '13800138004', skills: ['讲解', '活动协助', '摄影'], status: 'active' },
            { name: '陈志强', phone: '13800138005', skills: ['秩序维护', '急救'], status: 'active' },
            { name: '赵晓梅', phone: '13800138006', skills: ['检票', '活动协助'], status: 'active' },
            { name: '孙文博', phone: '13800138007', skills: ['讲解', '手语'], status: 'active' },
            { name: '周雅婷', phone: '13800138008', skills: ['活动协助', '文案', '摄影'], status: 'active' },
            { name: '吴俊杰', phone: '13800138009', skills: ['秩序维护', '电脑操作'], status: 'inactive' },
            { name: '郑丽娜', phone: '13800138010', skills: ['讲解', '外语'], status: 'active' },
            { name: '黄天宇', phone: '13800138011', skills: ['检票', '秩序维护'], status: 'active' },
            { name: '林小芳', phone: '13800138012', skills: ['活动协助', '文案'], status: 'active' }
        ];

        volunteers = volunteerNames.map((v, index) => ({
            id: generateId() + index,
            name: v.name,
            phone: v.phone,
            gender: index % 2 === 0 ? '男' : '女',
            age: 20 + Math.floor(Math.random() * 30),
            skills: v.skills,
            status: v.status,
            joinDate: `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
            totalHours: Math.floor(Math.random() * 500) + 50,
            serviceCount: Math.floor(Math.random() * 100) + 10,
            avatarColor: getAvatarColor(v.name),
            availableTimes: generateAvailableTimes(),
            remark: ''
        }));

        positions = [
            { id: generateId() + 'p1', type: 'guide', name: '展厅讲解员', description: '为观众提供专业的展品讲解服务', requiredSkills: ['讲解'], requiredNumber: 2, date: getCurrentDate(), timeSlot: '09:00-12:00', status: 'published' },
            { id: generateId() + 'p2', type: 'guide', name: '展厅讲解员', description: '为观众提供专业的展品讲解服务', requiredSkills: ['讲解'], requiredNumber: 2, date: getCurrentDate(), timeSlot: '14:00-17:00', status: 'published' },
            { id: generateId() + 'p3', type: 'ticket', name: '入口检票员', description: '负责入口检票、票务咨询', requiredSkills: ['检票'], requiredNumber: 3, date: getCurrentDate(), timeSlot: '09:00-12:00', status: 'published' },
            { id: generateId() + 'p4', type: 'order', name: '秩序维护员', description: '维护展厅秩序，解答咨询', requiredSkills: ['秩序维护'], requiredNumber: 2, date: getCurrentDate(), timeSlot: '10:00-16:00', status: 'published' },
            { id: generateId() + 'p5', type: 'activity', name: '活动协助员', description: '协助周末手工活动开展', requiredSkills: ['活动协助'], requiredNumber: 4, date: getDateAfter(2), timeSlot: '14:00-17:00', status: 'published' },
            { id: generateId() + 'p6', type: 'guide', name: '展厅讲解员', description: '为观众提供专业的展品讲解服务', requiredSkills: ['讲解'], requiredNumber: 3, date: getDateAfter(3), timeSlot: '09:00-12:00', status: 'published' },
            { id: generateId() + 'p7', type: 'ticket', name: '入口检票员', description: '负责入口检票、票务咨询', requiredSkills: ['检票'], requiredNumber: 2, date: getDateAfter(5), timeSlot: '09:00-17:00', status: 'draft' },
            { id: generateId() + 'p8', type: 'activity', name: '科普活动协助', description: '协助科普实验展示活动', requiredSkills: ['活动协助', '讲解'], requiredNumber: 3, date: getDateAfter(7), timeSlot: '10:00-16:00', status: 'published' }
        ];

        schedules = [
            { id: generateId() + 's1', volunteerId: volunteers[0].id, positionId: positions[0].id, date: getCurrentDate(), timeSlot: '09:00-12:00', type: 'guide', status: 'confirmed', reminderSent: true },
            { id: generateId() + 's2', volunteerId: volunteers[2].id, positionId: positions[2].id, date: getCurrentDate(), timeSlot: '09:00-12:00', type: 'ticket', status: 'confirmed', reminderSent: true },
            { id: generateId() + 's3', volunteerId: volunteers[4].id, positionId: positions[3].id, date: getCurrentDate(), timeSlot: '10:00-16:00', type: 'order', status: 'confirmed', reminderSent: false },
            { id: generateId() + 's4', volunteerId: volunteers[1].id, positionId: positions[1].id, date: getCurrentDate(), timeSlot: '14:00-17:00', type: 'guide', status: 'confirmed', reminderSent: false },
            { id: generateId() + 's5', volunteerId: volunteers[3].id, positionId: positions[4].id, date: getDateAfter(2), timeSlot: '14:00-17:00', type: 'activity', status: 'pending', reminderSent: false },
            { id: generateId() + 's6', volunteerId: volunteers[0].id, positionId: positions[5].id, date: getDateAfter(3), timeSlot: '09:00-12:00', type: 'guide', status: 'pending', reminderSent: false },
            { id: generateId() + 's7', volunteerId: volunteers[5].id, positionId: positions[4].id, date: getDateAfter(2), timeSlot: '14:00-17:00', type: 'activity', status: 'pending', reminderSent: false },
            { id: generateId() + 's8', volunteerId: volunteers[9].id, positionId: positions[5].id, date: getDateAfter(3), timeSlot: '09:00-12:00', type: 'guide', status: 'pending', reminderSent: false },
            { id: generateId() + 's9', volunteerId: volunteers[7].id, positionId: positions[7].id, date: getDateAfter(7), timeSlot: '10:00-16:00', type: 'activity', status: 'pending', reminderSent: false },
            { id: generateId() + 's10', volunteerId: volunteers[11].id, positionId: positions[7].id, date: getDateAfter(7), timeSlot: '10:00-16:00', type: 'activity', status: 'pending', reminderSent: false }
        ];

        checkins = [
            { id: generateId() + 'c1', scheduleId: schedules[0].id, volunteerId: volunteers[0].id, date: getCurrentDate(), checkInTime: '08:55', checkOutTime: null, status: 'on-time', hours: 0 },
            { id: generateId() + 'c2', scheduleId: schedules[1].id, volunteerId: volunteers[2].id, date: getCurrentDate(), checkInTime: '09:12', checkOutTime: null, status: 'late', hours: 0 },
            { id: generateId() + 'c3', scheduleId: schedules[2].id, volunteerId: volunteers[4].id, date: getCurrentDate(), checkInTime: null, checkOutTime: null, status: 'absent', hours: 0 }
        ];

        trainings = [
            { id: generateId() + 't1', name: '志愿精神与服务礼仪培训', date: '2024-11-15', time: '14:00-17:00', location: '多功能厅', trainer: '王主任', description: '志愿者基础培训，包括服务礼仪、沟通技巧等内容', participants: [volunteers[0].id, volunteers[1].id, volunteers[2].id, volunteers[3].id, volunteers[5].id, volunteers[7].id, volunteers[9].id, volunteers[11].id], status: 'completed' },
            { id: generateId() + 't2', name: '展厅讲解专业培训', date: '2024-11-22', time: '09:00-12:00', location: '第一展厅', trainer: '李老师', description: '展厅展品知识、讲解技巧培训', participants: [volunteers[0].id, volunteers[1].id, volunteers[3].id, volunteers[6].id, volunteers[9].id], status: 'completed' },
            { id: generateId() + 't3', name: '急救知识培训', date: '2024-12-05', time: '14:00-17:00', location: '培训室A', trainer: '红十字会讲师', description: '基础急救知识和技能培训', participants: [volunteers[0].id, volunteers[4].id, volunteers[6].id], status: 'completed' },
            { id: generateId() + 't4', name: '手语基础培训', date: getDateAfter(5), time: '14:00-17:00', location: '培训室B', trainer: '手语老师', description: '基础手语交流培训', participants: [volunteers[1].id, volunteers[3].id, volunteers[6].id], status: 'upcoming' },
            { id: generateId() + 't5', name: '活动策划与执行培训', date: getDateAfter(10), time: '09:00-12:00', location: '多功能厅', trainer: '活动部张老师', description: '文化活动策划与现场执行技巧', participants: [], status: 'upcoming' }
        ];

        evaluations = [
            { id: generateId() + 'e1', volunteerId: volunteers[0].id, date: '2024-11-20', score: 5, comment: '讲解非常专业，知识丰富，态度热情', visitorName: '王先生', serviceType: '讲解' },
            { id: generateId() + 'e2', volunteerId: volunteers[1].id, date: '2024-11-21', score: 5, comment: '英语讲解很棒，外国朋友很满意', visitorName: '李女士', serviceType: '讲解' },
            { id: generateId() + 'e3', volunteerId: volunteers[0].id, date: '2024-11-23', score: 4, comment: '讲解很清楚，希望能多些互动', visitorName: '张先生', serviceType: '讲解' },
            { id: generateId() + 'e4', volunteerId: volunteers[3].id, date: '2024-11-25', score: 5, comment: '活动组织得很好，孩子很喜欢', visitorName: '刘妈妈', serviceType: '活动协助' },
            { id: generateId() + 'e5', volunteerId: volunteers[2].id, date: '2024-11-26', score: 4, comment: '检票效率高，态度好', visitorName: '陈先生', serviceType: '检票' },
            { id: generateId() + 'e6', volunteerId: volunteers[9].id, date: '2024-11-28', score: 5, comment: '讲解员非常有耐心，赞！', visitorName: '赵女士', serviceType: '讲解' },
            { id: generateId() + 'e7', volunteerId: volunteers[4].id, date: '2024-12-01', score: 5, comment: '秩序维护很到位，有安全感', visitorName: '孙先生', serviceType: '秩序维护' },
            { id: generateId() + 'e8', volunteerId: volunteers[7].id, date: '2024-12-02', score: 4, comment: '活动协助很热心，摄影技术好', visitorName: '周女士', serviceType: '活动协助' }
        ];

        activityLogs = [
            { id: generateId() + 'a1', time: '2024-12-10 09:30:00', type: '排班', desc: '张明远 被安排到 展厅讲解员（上午）' },
            { id: generateId() + 'a2', time: '2024-12-10 09:32:00', type: '提醒', desc: '已发送值班提醒给 张明远' },
            { id: generateId() + 'a3', time: '2024-12-10 10:15:00', type: '签到', desc: '李思琪 签到成功（上午班）' },
            { id: generateId() + 'a4', time: '2024-12-10 14:20:00', type: '替换', desc: '王浩然 临时替换 吴俊杰 值班' },
            { id: generateId() + 'a5', time: '2024-12-09 16:00:00', type: '培训', desc: '急救知识培训 已完成，共8人参与' }
        ];
    }

    function generateAvailableTimes() {
        const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        const slots = ['上午', '下午', '晚上'];
        const result = {};
        days.forEach(day => {
            result[day] = [];
            slots.forEach(slot => {
                if (Math.random() > 0.4) {
                    result[day].push(slot);
                }
            });
        });
        return result;
    }

    function getCurrentDate() {
        const today = new Date();
        return formatDate(today);
    }

    function getDateAfter(days) {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return formatDate(date);
    }

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function getVolunteers() {
        return volunteers;
    }

    function getVolunteerById(id) {
        return volunteers.find(v => v.id === id);
    }

    function addVolunteer(volunteer) {
        volunteer.id = generateId();
        volunteer.avatarColor = getAvatarColor(volunteer.name);
        volunteer.totalHours = 0;
        volunteer.serviceCount = 0;
        volunteer.joinDate = getCurrentDate();
        volunteers.push(volunteer);
        return volunteer;
    }

    function updateVolunteer(id, data) {
        const index = volunteers.findIndex(v => v.id === id);
        if (index !== -1) {
            volunteers[index] = { ...volunteers[index], ...data };
            return volunteers[index];
        }
        return null;
    }

    function deleteVolunteer(id) {
        const index = volunteers.findIndex(v => v.id === id);
        if (index !== -1) {
            volunteers.splice(index, 1);
            return true;
        }
        return false;
    }

    function getPositions() {
        return positions;
    }

    function getPositionById(id) {
        return positions.find(p => p.id === id);
    }

    function addPosition(position) {
        position.id = generateId();
        position.status = position.status || 'draft';
        positions.push(position);
        return position;
    }

    function updatePosition(id, data) {
        const index = positions.findIndex(p => p.id === id);
        if (index !== -1) {
            positions[index] = { ...positions[index], ...data };
            return positions[index];
        }
        return null;
    }

    function deletePosition(id) {
        const index = positions.findIndex(p => p.id === id);
        if (index !== -1) {
            positions.splice(index, 1);
            return true;
        }
        return false;
    }

    function getSchedules() {
        return schedules;
    }

    function getScheduleById(id) {
        return schedules.find(s => s.id === id);
    }

    function getSchedulesByDate(date) {
        return schedules.filter(s => s.date === date);
    }

    function getSchedulesByVolunteer(volunteerId) {
        return schedules.filter(s => s.volunteerId === volunteerId);
    }

    function addSchedule(schedule) {
        schedule.id = generateId();
        schedule.status = schedule.status || 'pending';
        schedule.reminderSent = false;
        schedules.push(schedule);
        return schedule;
    }

    function updateSchedule(id, data) {
        const index = schedules.findIndex(s => s.id === id);
        if (index !== -1) {
            schedules[index] = { ...schedules[index], ...data };
            return schedules[index];
        }
        return null;
    }

    function deleteSchedule(id) {
        const index = schedules.findIndex(s => s.id === id);
        if (index !== -1) {
            schedules.splice(index, 1);
            return true;
        }
        return false;
    }

    function checkScheduleConflict(volunteerId, date, timeSlot) {
        const [newStart, newEnd] = parseTimeSlot(timeSlot);
        
        const existingSchedules = schedules.filter(
            s => s.volunteerId === volunteerId && s.date === date
        );

        for (const schedule of existingSchedules) {
            const [existStart, existEnd] = parseTimeSlot(schedule.timeSlot);
            if (timeSlotsOverlap(newStart, newEnd, existStart, existEnd)) {
                return schedule;
            }
        }
        return null;
    }

    function parseTimeSlot(timeSlot) {
        const parts = timeSlot.split('-');
        return [parts[0], parts[1]];
    }

    function timeSlotsOverlap(start1, end1, start2, end2) {
        const toMinutes = (time) => {
            const [h, m] = time.split(':').map(Number);
            return h * 60 + m;
        };
        const s1 = toMinutes(start1);
        const e1 = toMinutes(end1);
        const s2 = toMinutes(start2);
        const e2 = toMinutes(end2);
        return s1 < e2 && s2 < e1;
    }

    function getConflictsCount() {
        let count = 0;
        const scheduleMap = {};
        
        schedules.forEach(s => {
            const key = `${s.volunteerId}-${s.date}`;
            if (!scheduleMap[key]) {
                scheduleMap[key] = [];
            }
            scheduleMap[key].push(s);
        });

        Object.values(scheduleMap).forEach(daySchedules => {
            for (let i = 0; i < daySchedules.length; i++) {
                for (let j = i + 1; j < daySchedules.length; j++) {
                    const [s1, e1] = parseTimeSlot(daySchedules[i].timeSlot);
                    const [s2, e2] = parseTimeSlot(daySchedules[j].timeSlot);
                    if (timeSlotsOverlap(s1, e1, s2, e2)) {
                        count++;
                    }
                }
            }
        });
        return count;
    }

    function getCheckins() {
        return checkins;
    }

    function getCheckinsByDate(date) {
        return checkins.filter(c => c.date === date);
    }

    function addCheckin(checkin) {
        checkin.id = generateId();
        checkins.push(checkin);
        return checkin;
    }

    function updateCheckin(id, data) {
        const index = checkins.findIndex(c => c.id === id);
        if (index !== -1) {
            checkins[index] = { ...checkins[index], ...data };
            return checkins[index];
        }
        return null;
    }

    function getTrainings() {
        return trainings;
    }

    function getTrainingById(id) {
        return trainings.find(t => t.id === id);
    }

    function addTraining(training) {
        training.id = generateId();
        training.participants = training.participants || [];
        trainings.push(training);
        return training;
    }

    function updateTraining(id, data) {
        const index = trainings.findIndex(t => t.id === id);
        if (index !== -1) {
            trainings[index] = { ...trainings[index], ...data };
            return trainings[index];
        }
        return null;
    }

    function deleteTraining(id) {
        const index = trainings.findIndex(t => t.id === id);
        if (index !== -1) {
            trainings.splice(index, 1);
            return true;
        }
        return false;
    }

    function getEvaluations() {
        return evaluations;
    }

    function getEvaluationsByVolunteer(volunteerId) {
        return evaluations.filter(e => e.volunteerId === volunteerId);
    }

    function addEvaluation(evaluation) {
        evaluation.id = generateId();
        evaluations.push(evaluation);
        return evaluation;
    }

    function getActivityLogs() {
        return activityLogs;
    }

    function addActivityLog(type, desc) {
        const log = {
            id: generateId(),
            time: new Date().toLocaleString('zh-CN'),
            type,
            desc
        };
        activityLogs.unshift(log);
        return log;
    }

    function getStats() {
        const activeVolunteers = volunteers.filter(v => v.status === 'active').length;
        const todaySchedules = getSchedulesByDate(getCurrentDate());
        const thisMonthSchedules = schedules.filter(s => {
            const scheduleDate = new Date(s.date);
            const now = new Date();
            return scheduleDate.getMonth() === now.getMonth() && scheduleDate.getFullYear() === now.getFullYear();
        });
        const totalHours = volunteers.reduce((sum, v) => sum + v.totalHours, 0);

        return {
            totalVolunteers: volunteers.length,
            activeVolunteers,
            todaySchedules: todaySchedules.length,
            monthSchedules: thisMonthSchedules.length,
            totalHours,
            positions: positions.length,
            trainings: trainings.length,
            evaluations: evaluations.length
        };
    }

    function getShortageWarning() {
        const warnings = [];
        const today = new Date();
        
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() + i);
            const dateStr = formatDate(date);
            
            const dayPositions = positions.filter(p => p.date === dateStr && p.status === 'published');
            
            dayPositions.forEach(pos => {
                const assigned = schedules.filter(s => s.positionId === pos.id).length;
                const short = pos.requiredNumber - assigned;
                if (short > 0) {
                    warnings.push({
                        date: dateStr,
                        position: pos.name,
                        timeSlot: pos.timeSlot,
                        type: pos.type,
                        required: pos.requiredNumber,
                        assigned,
                        shortage: short
                    });
                }
            });
        }
        
        return warnings;
    }

    function getExcellentVolunteers(limit = 10) {
        return [...volunteers]
            .filter(v => v.status === 'active')
            .sort((a, b) => {
                const aAvgScore = getAverageScore(a.id);
                const bAvgScore = getAverageScore(b.id);
                if (bAvgScore !== aAvgScore) return bAvgScore - aAvgScore;
                return b.totalHours - a.totalHours;
            })
            .slice(0, limit);
    }

    function getAverageScore(volunteerId) {
        const volunteerEvals = evaluations.filter(e => e.volunteerId === volunteerId);
        if (volunteerEvals.length === 0) return 0;
        const sum = volunteerEvals.reduce((acc, e) => acc + e.score, 0);
        return sum / volunteerEvals.length;
    }

    function generateMonthlyReport(year, month) {
        const monthSchedules = schedules.filter(s => {
            const d = new Date(s.date);
            return d.getFullYear() === year && d.getMonth() === month;
        });

        const monthCheckins = checkins.filter(c => {
            const d = new Date(c.date);
            return d.getFullYear() === year && d.getMonth() === month;
        });

        const monthEvaluations = evaluations.filter(e => {
            const d = new Date(e.date);
            return d.getFullYear() === year && d.getMonth() === month;
        });

        const volunteerStats = {};
        volunteers.forEach(v => {
            volunteerStats[v.id] = {
                name: v.name,
                totalShifts: 0,
                totalHours: 0,
                onTimeCount: 0,
                lateCount: 0,
                absentCount: 0,
                avgScore: getAverageScore(v.id)
            };
        });

        monthSchedules.forEach(s => {
            if (volunteerStats[s.volunteerId]) {
                volunteerStats[s.volunteerId].totalShifts++;
            }
        });

        monthCheckins.forEach(c => {
            if (volunteerStats[c.volunteerId]) {
                if (c.status === 'on-time') volunteerStats[c.volunteerId].onTimeCount++;
                if (c.status === 'late') volunteerStats[c.volunteerId].lateCount++;
                if (c.status === 'absent') volunteerStats[c.volunteerId].absentCount++;
                volunteerStats[c.volunteerId].totalHours += c.hours || 0;
            }
        });

        const positionStats = {};
        Object.keys(POSITION_TYPES).forEach(type => {
            positionStats[type] = {
                name: POSITION_TYPES[type].name,
                count: 0,
                hours: 0
            };
        });

        monthSchedules.forEach(s => {
            if (positionStats[s.type]) {
                positionStats[s.type].count++;
            }
        });

        return {
            year,
            month,
            totalShifts: monthSchedules.length,
            totalCheckins: monthCheckins.length,
            totalEvaluations: monthEvaluations.length,
            volunteerStats: Object.values(volunteerStats).filter(v => v.totalShifts > 0),
            positionStats: Object.values(positionStats)
        };
    }

    function archiveActivity(activityId) {
        const index = positions.findIndex(p => p.id === activityId);
        if (index !== -1) {
            positions[index].status = 'archived';
            return positions[index];
        }
        return null;
    }

    return {
        SKILLS,
        POSITION_TYPES,
        initMockData,
        getCurrentDate,
        getDateAfter,
        formatDate,
        
        getVolunteers,
        getVolunteerById,
        addVolunteer,
        updateVolunteer,
        deleteVolunteer,
        
        getPositions,
        getPositionById,
        addPosition,
        updatePosition,
        deletePosition,
        
        getSchedules,
        getScheduleById,
        getSchedulesByDate,
        getSchedulesByVolunteer,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        checkScheduleConflict,
        getConflictsCount,
        
        getCheckins,
        getCheckinsByDate,
        addCheckin,
        updateCheckin,
        
        getTrainings,
        getTrainingById,
        addTraining,
        updateTraining,
        deleteTraining,
        
        getEvaluations,
        getEvaluationsByVolunteer,
        addEvaluation,
        
        getActivityLogs,
        addActivityLog,
        
        getStats,
        getShortageWarning,
        getExcellentVolunteers,
        getAverageScore,
        generateMonthlyReport,
        archiveActivity
    };
})();
