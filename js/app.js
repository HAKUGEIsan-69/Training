// ==================================
// TrainMax Pro - JavaScript
// 筋力トレーニング記録システム
// ==================================

// ========== アプリケーション状態 ==========
const AppState = {
    workouts: [],
    templates: [],
    bodyWeights: [],
    currentWorkout: {
        name: '',
        date: new Date().toISOString().split('T')[0],
        exercises: []
    },
    charts: {},
    timerInterval: null,
    timerSeconds: 0,
    timerRunning: false
};

// ========== エクササイズデータベース ==========
const ExerciseDatabase = [
    // 胸
    { name: 'ベンチプレス', muscleGroup: 'chest', compound: true },
    { name: 'インクラインベンチプレス', muscleGroup: 'chest', compound: true },
    { name: 'ダンベルフライ', muscleGroup: 'chest', compound: false },
    { name: 'ダンベルベンチプレス', muscleGroup: 'chest', compound: true },
    { name: 'チェストプレス', muscleGroup: 'chest', compound: true },
    { name: 'ケーブルクロスオーバー', muscleGroup: 'chest', compound: false },
    { name: 'ディップス', muscleGroup: 'chest', compound: true },

    // 背中
    { name: 'デッドリフト', muscleGroup: 'back', compound: true },
    { name: 'ベントオーバーロウ', muscleGroup: 'back', compound: true },
    { name: 'ラットプルダウン', muscleGroup: 'back', compound: true },
    { name: 'シーテッドロウ', muscleGroup: 'back', compound: true },
    { name: 'ワンハンドダンベルロウ', muscleGroup: 'back', compound: true },
    { name: 'プルアップ', muscleGroup: 'back', compound: true },
    { name: 'チンアップ', muscleGroup: 'back', compound: true },
    { name: 'Tバーロウ', muscleGroup: 'back', compound: true },

    // 脚
    { name: 'スクワット', muscleGroup: 'legs', compound: true },
    { name: 'レッグプレス', muscleGroup: 'legs', compound: true },
    { name: 'ルーマニアンデッドリフト', muscleGroup: 'legs', compound: true },
    { name: 'レッグカール', muscleGroup: 'legs', compound: false },
    { name: 'レッグエクステンション', muscleGroup: 'legs', compound: false },
    { name: 'ランジ', muscleGroup: 'legs', compound: true },
    { name: 'ブルガリアンスクワット', muscleGroup: 'legs', compound: true },
    { name: 'カーフレイズ', muscleGroup: 'legs', compound: false },

    // 肩
    { name: 'ショルダープレス', muscleGroup: 'shoulders', compound: true },
    { name: 'ダンベルショルダープレス', muscleGroup: 'shoulders', compound: true },
    { name: 'サイドレイズ', muscleGroup: 'shoulders', compound: false },
    { name: 'フロントレイズ', muscleGroup: 'shoulders', compound: false },
    { name: 'リアデルトフライ', muscleGroup: 'shoulders', compound: false },
    { name: 'アーノルドプレス', muscleGroup: 'shoulders', compound: true },
    { name: 'アップライトロウ', muscleGroup: 'shoulders', compound: true },

    // 腕
    { name: 'バーベルカール', muscleGroup: 'arms', compound: false },
    { name: 'ダンベルカール', muscleGroup: 'arms', compound: false },
    { name: 'ハンマーカール', muscleGroup: 'arms', compound: false },
    { name: 'トライセップエクステンション', muscleGroup: 'arms', compound: false },
    { name: 'トライセッププッシュダウン', muscleGroup: 'arms', compound: false },
    { name: 'スカルクラッシャー', muscleGroup: 'arms', compound: false },
    { name: 'クローズグリップベンチプレス', muscleGroup: 'arms', compound: true },

    // コア
    { name: 'プランク', muscleGroup: 'core', compound: false },
    { name: 'クランチ', muscleGroup: 'core', compound: false },
    { name: 'レッグレイズ', muscleGroup: 'core', compound: false },
    { name: 'ロシアンツイスト', muscleGroup: 'core', compound: false },
    { name: 'ハンギングレッグレイズ', muscleGroup: 'core', compound: false },
    { name: 'アブローラー', muscleGroup: 'core', compound: false }
];

// ========== 初期化 ==========
document.addEventListener('DOMContentLoaded', () => {
    loadDataFromStorage();
    initializeNavigation();
    initializeWorkoutView();
    initializeHistoryView();
    initializeAnalyticsView();
    initializeUtilitiesView();
    initializeSettingsView();
    updateDashboard();
    setCurrentDate();
});

// ========== データ管理 ==========
function loadDataFromStorage() {
    const stored = localStorage.getItem('trainMaxData');
    if (stored) {
        const data = JSON.parse(stored);
        AppState.workouts = data.workouts || [];
        AppState.templates = data.templates || [];
        AppState.bodyWeights = data.bodyWeights || [];
    }
}

function saveDataToStorage() {
    const data = {
        workouts: AppState.workouts,
        templates: AppState.templates,
        bodyWeights: AppState.bodyWeights
    };
    localStorage.setItem('trainMaxData', JSON.stringify(data));
    showNotification('データを保存しました', 'success');
}

// ========== ナビゲーション ==========
function initializeNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetView = btn.getAttribute('data-view');
            switchView(targetView);

            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
}

function switchView(viewName) {
    const views = document.querySelectorAll('.view-section');
    views.forEach(view => view.classList.remove('active'));

    const targetView = document.getElementById(`${viewName}-view`);
    if (targetView) {
        targetView.classList.add('active');

        // ビュー切り替え時に必要な更新を実行
        if (viewName === 'dashboard') updateDashboard();
        if (viewName === 'history') renderHistoryList();
        if (viewName === 'analytics') updateAnalyticsView();
    }
}

// ========== ダッシュボード ==========
function updateDashboard() {
    updateStats();
    updateVolumeChart();
    updateMuscleGroupChart();
    updateRecentPRs();
}

function updateStats() {
    const totalWorkouts = AppState.workouts.length;
    const totalVolume = AppState.workouts.reduce((sum, w) => sum + calculateWorkoutVolume(w), 0);

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthWorkouts = AppState.workouts.filter(w => new Date(w.date) >= monthStart).length;

    const avgDuration = totalWorkouts > 0
        ? Math.round(AppState.workouts.reduce((sum, w) => sum + (w.duration || 60), 0) / totalWorkouts)
        : 0;

    document.getElementById('total-workouts').textContent = totalWorkouts;
    document.getElementById('total-volume').textContent = totalVolume.toLocaleString();
    document.getElementById('month-workouts').textContent = monthWorkouts;
    document.getElementById('avg-duration').textContent = avgDuration;
}

function calculateWorkoutVolume(workout) {
    let volume = 0;
    workout.exercises.forEach(exercise => {
        exercise.sets.forEach(set => {
            if (set.weight && set.reps) {
                volume += parseFloat(set.weight) * parseInt(set.reps);
            }
        });
    });
    return Math.round(volume);
}

function updateVolumeChart() {
    const ctx = document.getElementById('volume-chart');
    if (!ctx) return;

    // 過去30日のデータを取得
    const last30Days = getLast30DaysData();

    if (AppState.charts.volumeChart) {
        AppState.charts.volumeChart.destroy();
    }

    AppState.charts.volumeChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last30Days.map(d => d.date),
            datasets: [{
                label: 'ボリューム (kg)',
                data: last30Days.map(d => d.volume),
                borderColor: '#c9a961',
                backgroundColor: 'rgba(201, 169, 97, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function getLast30DaysData() {
    const result = [];
    const now = new Date();

    for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        const dayWorkouts = AppState.workouts.filter(w => w.date === dateStr);
        const volume = dayWorkouts.reduce((sum, w) => sum + calculateWorkoutVolume(w), 0);

        result.push({
            date: formatDate(dateStr),
            volume: volume
        });
    }

    return result;
}

function updateMuscleGroupChart() {
    const ctx = document.getElementById('muscle-group-chart');
    if (!ctx) return;

    const muscleGroupData = calculateMuscleGroupVolume();

    if (AppState.charts.muscleGroupChart) {
        AppState.charts.muscleGroupChart.destroy();
    }

    AppState.charts.muscleGroupChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(muscleGroupData),
            datasets: [{
                data: Object.values(muscleGroupData),
                backgroundColor: [
                    '#c9a961',
                    '#2c3e50',
                    '#27ae60',
                    '#f39c12',
                    '#e74c3c',
                    '#3498db'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });
}

function calculateMuscleGroupVolume() {
    const volumes = {
        '胸': 0,
        '背中': 0,
        '脚': 0,
        '肩': 0,
        '腕': 0,
        'コア': 0
    };

    const muscleGroupMap = {
        'chest': '胸',
        'back': '背中',
        'legs': '脚',
        'shoulders': '肩',
        'arms': '腕',
        'core': 'コア'
    };

    AppState.workouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
            const dbExercise = ExerciseDatabase.find(e => e.name === exercise.name);
            if (dbExercise) {
                const japaneseGroup = muscleGroupMap[dbExercise.muscleGroup];
                const volume = exercise.sets.reduce((sum, set) => {
                    return sum + (parseFloat(set.weight || 0) * parseInt(set.reps || 0));
                }, 0);
                volumes[japaneseGroup] += volume;
            }
        });
    });

    return volumes;
}

function updateRecentPRs() {
    const prsList = document.getElementById('recent-prs-list');
    if (!prsList) return;

    const prs = findRecentPRs();

    if (prs.length === 0) {
        prsList.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">まだ記録がありません</p>';
        return;
    }

    prsList.innerHTML = prs.map(pr => `
        <div class="pr-item">
            <div>
                <strong>${pr.exerciseName}</strong><br>
                <small>${pr.weight}kg × ${pr.reps}レップ (推定1RM: ${pr.estimated1RM}kg)</small>
            </div>
            <div style="text-align: right;">
                <small>${formatDate(pr.date)}</small>
            </div>
        </div>
    `).join('');
}

function findRecentPRs() {
    const exercisePRs = {};

    // 各エクササイズの最高記録を見つける
    AppState.workouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
            exercise.sets.forEach(set => {
                if (set.weight && set.reps) {
                    const estimated1RM = calculate1RM(parseFloat(set.weight), parseInt(set.reps));

                    if (!exercisePRs[exercise.name] || estimated1RM > exercisePRs[exercise.name].estimated1RM) {
                        exercisePRs[exercise.name] = {
                            exerciseName: exercise.name,
                            weight: set.weight,
                            reps: set.reps,
                            estimated1RM: estimated1RM,
                            date: workout.date
                        };
                    }
                }
            });
        });
    });

    // 日付順にソートして最新5件を返す
    return Object.values(exercisePRs)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
}

// ========== ワークアウトビュー ==========
function initializeWorkoutView() {
    document.getElementById('workout-date').value = AppState.currentWorkout.date;

    document.getElementById('add-exercise-btn').addEventListener('click', showExerciseModal);
    document.getElementById('save-workout-btn').addEventListener('click', saveWorkout);
    document.getElementById('close-modal-btn').addEventListener('click', closeExerciseModal);
    document.getElementById('add-custom-exercise-btn').addEventListener('click', addCustomExercise);
    document.getElementById('load-template-btn').addEventListener('click', showTemplateModal);
    document.getElementById('save-template-btn').addEventListener('click', saveAsTemplate);
    document.getElementById('close-template-modal-btn').addEventListener('click', closeTemplateModal);

    // エクササイズフィルタリング
    document.getElementById('muscle-group-filter').addEventListener('change', filterExercises);
    document.getElementById('exercise-search').addEventListener('input', filterExercises);
}

function setCurrentDate() {
    const dateInput = document.getElementById('workout-date');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }
}

function showExerciseModal() {
    const modal = document.getElementById('exercise-modal');
    modal.classList.add('active');
    renderExerciseOptions();
}

function closeExerciseModal() {
    document.getElementById('exercise-modal').classList.remove('active');
}

function renderExerciseOptions(exercises = ExerciseDatabase) {
    const container = document.getElementById('exercise-options');
    container.innerHTML = exercises.map(exercise => `
        <div class="exercise-option" onclick="addExerciseToWorkout('${exercise.name}', '${exercise.muscleGroup}')">
            <span>${exercise.name}</span>
            <span style="font-size: 0.85rem; color: var(--text-secondary);">${getMuscleGroupJapanese(exercise.muscleGroup)}</span>
        </div>
    `).join('');
}

function filterExercises() {
    const muscleGroup = document.getElementById('muscle-group-filter').value;
    const searchTerm = document.getElementById('exercise-search').value.toLowerCase();

    let filtered = ExerciseDatabase;

    if (muscleGroup) {
        filtered = filtered.filter(e => e.muscleGroup === muscleGroup);
    }

    if (searchTerm) {
        filtered = filtered.filter(e => e.name.toLowerCase().includes(searchTerm));
    }

    renderExerciseOptions(filtered);
}

function getMuscleGroupJapanese(muscleGroup) {
    const map = {
        'chest': '胸',
        'back': '背中',
        'legs': '脚',
        'shoulders': '肩',
        'arms': '腕',
        'core': 'コア'
    };
    return map[muscleGroup] || muscleGroup;
}

function addExerciseToWorkout(exerciseName, muscleGroup) {
    const exercise = {
        name: exerciseName,
        muscleGroup: muscleGroup,
        sets: [
            { weight: '', reps: '', notes: '' },
            { weight: '', reps: '', notes: '' },
            { weight: '', reps: '', notes: '' }
        ]
    };

    AppState.currentWorkout.exercises.push(exercise);
    renderExerciseList();
    closeExerciseModal();
    showNotification(`${exerciseName}を追加しました`, 'success');
}

function addCustomExercise() {
    const name = prompt('エクササイズ名を入力してください:');
    if (name) {
        const muscleGroup = document.getElementById('muscle-group-filter').value || 'other';
        addExerciseToWorkout(name, muscleGroup);
    }
}

function renderExerciseList() {
    const container = document.getElementById('exercise-list');

    if (AppState.currentWorkout.exercises.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">エクササイズを追加してください</p>';
        return;
    }

    container.innerHTML = AppState.currentWorkout.exercises.map((exercise, exIndex) => `
        <div class="exercise-item">
            <div class="exercise-header">
                <div>
                    <div class="exercise-name">${exercise.name}</div>
                    <div class="exercise-muscle-group">${getMuscleGroupJapanese(exercise.muscleGroup)}</div>
                </div>
                <button class="danger-btn small-btn" onclick="removeExercise(${exIndex})">削除</button>
            </div>
            <div class="sets-container">
                ${exercise.sets.map((set, setIndex) => `
                    <div class="set-row">
                        <span class="set-label">Set ${setIndex + 1}</span>
                        <input type="number" placeholder="重量(kg)" step="0.5" value="${set.weight}"
                               onchange="updateSet(${exIndex}, ${setIndex}, 'weight', this.value)">
                        <input type="number" placeholder="レップ" value="${set.reps}"
                               onchange="updateSet(${exIndex}, ${setIndex}, 'reps', this.value)">
                        <input type="text" placeholder="メモ" value="${set.notes}"
                               onchange="updateSet(${exIndex}, ${setIndex}, 'notes', this.value)">
                        <button class="danger-btn small-btn" onclick="removeSet(${exIndex}, ${setIndex})">×</button>
                    </div>
                `).join('')}
            </div>
            <button class="secondary-btn small-btn" onclick="addSet(${exIndex})" style="margin-top: 0.5rem;">セット追加</button>
        </div>
    `).join('');
}

function updateSet(exerciseIndex, setIndex, field, value) {
    AppState.currentWorkout.exercises[exerciseIndex].sets[setIndex][field] = value;
}

function addSet(exerciseIndex) {
    AppState.currentWorkout.exercises[exerciseIndex].sets.push({ weight: '', reps: '', notes: '' });
    renderExerciseList();
}

function removeSet(exerciseIndex, setIndex) {
    AppState.currentWorkout.exercises[exerciseIndex].sets.splice(setIndex, 1);
    renderExerciseList();
}

function removeExercise(exerciseIndex) {
    if (confirm('このエクササイズを削除しますか？')) {
        AppState.currentWorkout.exercises.splice(exerciseIndex, 1);
        renderExerciseList();
    }
}

function saveWorkout() {
    const name = document.getElementById('workout-name').value || '無題のワークアウト';
    const date = document.getElementById('workout-date').value;

    if (AppState.currentWorkout.exercises.length === 0) {
        showNotification('エクササイズを追加してください', 'error');
        return;
    }

    const workout = {
        id: Date.now(),
        name: name,
        date: date,
        exercises: JSON.parse(JSON.stringify(AppState.currentWorkout.exercises)),
        duration: 60, // デフォルト60分
        timestamp: new Date().toISOString()
    };

    AppState.workouts.push(workout);
    saveDataToStorage();

    // リセット
    AppState.currentWorkout = {
        name: '',
        date: new Date().toISOString().split('T')[0],
        exercises: []
    };

    document.getElementById('workout-name').value = '';
    renderExerciseList();
    updateDashboard();

    showNotification('ワークアウトを保存しました！', 'success');
}

function saveAsTemplate() {
    if (AppState.currentWorkout.exercises.length === 0) {
        showNotification('エクササイズを追加してください', 'error');
        return;
    }

    const name = prompt('テンプレート名を入力してください:');
    if (name) {
        const template = {
            id: Date.now(),
            name: name,
            exercises: JSON.parse(JSON.stringify(AppState.currentWorkout.exercises))
        };

        AppState.templates.push(template);
        saveDataToStorage();
        showNotification('テンプレートを保存しました', 'success');
    }
}

function showTemplateModal() {
    const modal = document.getElementById('template-modal');
    modal.classList.add('active');
    renderTemplateList();
}

function closeTemplateModal() {
    document.getElementById('template-modal').classList.remove('active');
}

function renderTemplateList() {
    const container = document.getElementById('template-list');

    if (AppState.templates.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">テンプレートがありません</p>';
        return;
    }

    container.innerHTML = AppState.templates.map(template => `
        <div class="template-item">
            <span>${template.name} (${template.exercises.length}種目)</span>
            <div style="display: flex; gap: 0.5rem;">
                <button class="primary-btn small-btn" onclick="loadTemplate(${template.id})">読込</button>
                <button class="danger-btn small-btn" onclick="deleteTemplate(${template.id})">削除</button>
            </div>
        </div>
    `).join('');
}

function loadTemplate(templateId) {
    const template = AppState.templates.find(t => t.id === templateId);
    if (template) {
        AppState.currentWorkout.exercises = JSON.parse(JSON.stringify(template.exercises));
        renderExerciseList();
        closeTemplateModal();
        showNotification(`${template.name}を読み込みました`, 'success');
    }
}

function deleteTemplate(templateId) {
    if (confirm('このテンプレートを削除しますか？')) {
        AppState.templates = AppState.templates.filter(t => t.id !== templateId);
        saveDataToStorage();
        renderTemplateList();
        showNotification('テンプレートを削除しました', 'success');
    }
}

// ========== 履歴ビュー ==========
function initializeHistoryView() {
    document.getElementById('history-search').addEventListener('input', renderHistoryList);
    document.getElementById('history-sort').addEventListener('change', renderHistoryList);
}

function renderHistoryList() {
    const container = document.getElementById('history-list');
    const searchTerm = document.getElementById('history-search').value.toLowerCase();
    const sortBy = document.getElementById('history-sort').value;

    let workouts = [...AppState.workouts];

    // 検索フィルタ
    if (searchTerm) {
        workouts = workouts.filter(w =>
            w.name.toLowerCase().includes(searchTerm) ||
            w.exercises.some(e => e.name.toLowerCase().includes(searchTerm))
        );
    }

    // ソート
    workouts.sort((a, b) => {
        switch(sortBy) {
            case 'date-desc':
                return new Date(b.date) - new Date(a.date);
            case 'date-asc':
                return new Date(a.date) - new Date(b.date);
            case 'volume-desc':
                return calculateWorkoutVolume(b) - calculateWorkoutVolume(a);
            case 'volume-asc':
                return calculateWorkoutVolume(a) - calculateWorkoutVolume(b);
            default:
                return 0;
        }
    });

    if (workouts.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">ワークアウト履歴がありません</p>';
        return;
    }

    container.innerHTML = workouts.map(workout => {
        const volume = calculateWorkoutVolume(workout);
        const exerciseCount = workout.exercises.length;
        const totalSets = workout.exercises.reduce((sum, e) => sum + e.sets.length, 0);

        return `
            <div class="history-item">
                <div class="history-header">
                    <span class="history-name">${workout.name}</span>
                    <span class="history-date">${formatDate(workout.date)}</span>
                </div>
                <div class="history-stats">
                    <div class="history-stat">
                        <div class="history-stat-label">種目</div>
                        <div class="history-stat-value">${exerciseCount}</div>
                    </div>
                    <div class="history-stat">
                        <div class="history-stat-label">セット</div>
                        <div class="history-stat-value">${totalSets}</div>
                    </div>
                    <div class="history-stat">
                        <div class="history-stat-label">ボリューム</div>
                        <div class="history-stat-value">${volume.toLocaleString()}kg</div>
                    </div>
                </div>
                <details style="margin-top: 1rem;">
                    <summary style="cursor: pointer; color: var(--accent-color); font-weight: 600;">詳細を表示</summary>
                    <div style="margin-top: 1rem;">
                        ${workout.exercises.map(exercise => `
                            <div style="margin-bottom: 1rem; padding: 0.5rem; background: var(--light-bg); border-radius: 4px;">
                                <strong>${exercise.name}</strong><br>
                                ${exercise.sets.map((set, idx) =>
                                    `Set ${idx + 1}: ${set.weight}kg × ${set.reps}レップ ${set.notes ? `(${set.notes})` : ''}`
                                ).join('<br>')}
                            </div>
                        `).join('')}
                    </div>
                </details>
                <div class="history-actions">
                    <button class="secondary-btn small-btn" onclick="repeatWorkout(${workout.id})">再実行</button>
                    <button class="danger-btn small-btn" onclick="deleteWorkout(${workout.id})">削除</button>
                </div>
            </div>
        `;
    }).join('');
}

function repeatWorkout(workoutId) {
    const workout = AppState.workouts.find(w => w.id === workoutId);
    if (workout) {
        AppState.currentWorkout.exercises = JSON.parse(JSON.stringify(workout.exercises));
        document.getElementById('workout-name').value = workout.name;
        switchView('workout');
        renderExerciseList();
        showNotification('ワークアウトを読み込みました', 'success');
    }
}

function deleteWorkout(workoutId) {
    if (confirm('このワークアウトを削除しますか？')) {
        AppState.workouts = AppState.workouts.filter(w => w.id !== workoutId);
        saveDataToStorage();
        renderHistoryList();
        updateDashboard();
        showNotification('ワークアウトを削除しました', 'success');
    }
}

// ========== 分析ビュー ==========
function initializeAnalyticsView() {
    populateAnalyticsExerciseSelect();
    document.getElementById('analytics-exercise').addEventListener('change', updateAnalyticsView);
    document.getElementById('analytics-period').addEventListener('change', updateAnalyticsView);
}

function populateAnalyticsExerciseSelect() {
    const select = document.getElementById('analytics-exercise');
    const exercises = new Set();

    AppState.workouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
            exercises.add(exercise.name);
        });
    });

    select.innerHTML = '<option value="">エクササイズを選択</option>' +
        Array.from(exercises).sort().map(name =>
            `<option value="${name}">${name}</option>`
        ).join('');
}

function updateAnalyticsView() {
    const selectedExercise = document.getElementById('analytics-exercise').value;
    const period = parseInt(document.getElementById('analytics-period').value);

    if (!selectedExercise) {
        document.getElementById('estimated-1rm').textContent = '-';
        document.getElementById('avg-volume-analytics').textContent = '-';
        document.getElementById('total-reps').textContent = '-';
        document.getElementById('progressive-overload').textContent = '-';
        document.getElementById('insights-list').innerHTML = '<p style="text-align: center; color: var(--text-secondary);">エクササイズを選択してください</p>';
        return;
    }

    const data = getExerciseData(selectedExercise, period);

    // 推定1RM
    const max1RM = data.reduce((max, d) => Math.max(max, d.estimated1RM), 0);
    document.getElementById('estimated-1rm').textContent = max1RM > 0 ? `${max1RM.toFixed(1)} kg` : '-';

    // 平均ボリューム
    const avgVolume = data.length > 0
        ? data.reduce((sum, d) => sum + d.volume, 0) / data.length
        : 0;
    document.getElementById('avg-volume-analytics').textContent = avgVolume > 0 ? `${avgVolume.toFixed(0)} kg` : '-';

    // 総レップ数
    const totalReps = data.reduce((sum, d) => sum + d.totalReps, 0);
    document.getElementById('total-reps').textContent = totalReps;

    // プログレッシブオーバーロード
    const overload = calculateProgressiveOverload(data);
    document.getElementById('progressive-overload').textContent = overload;

    // チャート更新
    update1RMChart(data);
    updateExerciseVolumeChart(data);

    // インサイト生成
    generateInsights(selectedExercise, data);
}

function getExerciseData(exerciseName, days) {
    const cutoffDate = new Date();
    if (days !== 'all') {
        cutoffDate.setDate(cutoffDate.getDate() - days);
    } else {
        cutoffDate.setFullYear(2000); // すべての期間
    }

    const data = [];

    AppState.workouts
        .filter(w => new Date(w.date) >= cutoffDate)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .forEach(workout => {
            workout.exercises
                .filter(e => e.name === exerciseName)
                .forEach(exercise => {
                    let volume = 0;
                    let totalReps = 0;
                    let maxWeight = 0;
                    let max1RM = 0;

                    exercise.sets.forEach(set => {
                        const weight = parseFloat(set.weight) || 0;
                        const reps = parseInt(set.reps) || 0;

                        volume += weight * reps;
                        totalReps += reps;
                        maxWeight = Math.max(maxWeight, weight);

                        if (weight > 0 && reps > 0) {
                            const estimated = calculate1RM(weight, reps);
                            max1RM = Math.max(max1RM, estimated);
                        }
                    });

                    data.push({
                        date: workout.date,
                        volume: volume,
                        totalReps: totalReps,
                        maxWeight: maxWeight,
                        estimated1RM: max1RM
                    });
                });
        });

    return data;
}

function calculate1RM(weight, reps) {
    // Epley公式: 1RM = weight × (1 + reps / 30)
    if (reps === 1) return weight;
    return weight * (1 + reps / 30);
}

function calculateProgressiveOverload(data) {
    if (data.length < 2) return '-';

    const recentData = data.slice(-5);
    const olderData = data.slice(-10, -5);

    if (olderData.length === 0) return '-';

    const recentAvg = recentData.reduce((sum, d) => sum + d.volume, 0) / recentData.length;
    const olderAvg = olderData.reduce((sum, d) => sum + d.volume, 0) / olderData.length;

    const change = ((recentAvg - olderAvg) / olderAvg * 100);

    return `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
}

function update1RMChart(data) {
    const ctx = document.getElementById('one-rm-chart');
    if (!ctx) return;

    if (AppState.charts.oneRMChart) {
        AppState.charts.oneRMChart.destroy();
    }

    AppState.charts.oneRMChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => formatDate(d.date)),
            datasets: [{
                label: '推定1RM (kg)',
                data: data.map(d => d.estimated1RM),
                borderColor: '#c9a961',
                backgroundColor: 'rgba(201, 169, 97, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });
}

function updateExerciseVolumeChart(data) {
    const ctx = document.getElementById('exercise-volume-chart');
    if (!ctx) return;

    if (AppState.charts.exerciseVolumeChart) {
        AppState.charts.exerciseVolumeChart.destroy();
    }

    AppState.charts.exerciseVolumeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => formatDate(d.date)),
            datasets: [{
                label: 'ボリューム (kg)',
                data: data.map(d => d.volume),
                backgroundColor: 'rgba(201, 169, 97, 0.7)',
                borderColor: '#c9a961',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function generateInsights(exerciseName, data) {
    const container = document.getElementById('insights-list');
    const insights = [];

    if (data.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">データがありません</p>';
        return;
    }

    // 最新の1RM
    const latest1RM = data[data.length - 1].estimated1RM;
    const first1RM = data[0].estimated1RM;
    const improvement = ((latest1RM - first1RM) / first1RM * 100);

    if (improvement > 5) {
        insights.push({
            type: 'success',
            text: `素晴らしい！${exerciseName}の推定1RMが${improvement.toFixed(1)}%向上しています。`
        });
    } else if (improvement < -5) {
        insights.push({
            type: 'warning',
            text: `${exerciseName}の推定1RMが低下しています。フォームや回復期間を見直しましょう。`
        });
    }

    // ボリュームトレンド
    const recentVolume = data.slice(-3).reduce((sum, d) => sum + d.volume, 0) / 3;
    const olderVolume = data.slice(0, Math.min(3, data.length)).reduce((sum, d) => sum + d.volume, 0) / Math.min(3, data.length);

    if (recentVolume > olderVolume * 1.2) {
        insights.push({
            type: 'success',
            text: 'トレーニングボリュームが増加しています。プログレッシブオーバーロードが効いています！'
        });
    }

    // 頻度チェック
    const daysSinceFirst = (new Date(data[data.length - 1].date) - new Date(data[0].date)) / (1000 * 60 * 60 * 24);
    const frequency = data.length / (daysSinceFirst / 7);

    if (frequency < 1) {
        insights.push({
            type: 'info',
            text: `${exerciseName}の頻度は週${frequency.toFixed(1)}回です。頻度を増やすことで更なる成長が期待できます。`
        });
    }

    if (insights.length === 0) {
        insights.push({
            type: 'info',
            text: '順調にトレーニングを続けています。この調子で頑張りましょう！'
        });
    }

    container.innerHTML = insights.map(insight => `
        <div class="insight-item ${insight.type}">
            ${insight.text}
        </div>
    `).join('');
}

// ========== ユーティリティビュー ==========
function initializeUtilitiesView() {
    // プレート計算機
    document.getElementById('calculate-plates-btn').addEventListener('click', calculatePlates);

    // レストタイマー
    document.querySelectorAll('.timer-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const seconds = parseInt(btn.getAttribute('data-seconds'));
            setTimerSeconds(seconds);
        });
    });

    document.getElementById('timer-start-btn').addEventListener('click', startTimer);
    document.getElementById('timer-pause-btn').addEventListener('click', pauseTimer);
    document.getElementById('timer-reset-btn').addEventListener('click', resetTimer);

    document.getElementById('custom-timer').addEventListener('change', (e) => {
        setTimerSeconds(parseInt(e.target.value) || 0);
    });

    // 1RM計算機
    document.getElementById('calculate-1rm-btn').addEventListener('click', calculate1RMUtility);

    // 体重記録
    document.getElementById('body-weight-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('save-body-weight-btn').addEventListener('click', saveBodyWeight);
    renderBodyWeightHistory();
}

function calculatePlates() {
    const targetWeight = parseFloat(document.getElementById('target-weight').value);
    const barWeight = parseFloat(document.getElementById('bar-weight').value);

    if (!targetWeight || !barWeight) {
        showNotification('重量を入力してください', 'error');
        return;
    }

    const weightPerSide = (targetWeight - barWeight) / 2;

    if (weightPerSide < 0) {
        showNotification('目標重量がバー重量より軽いです', 'error');
        return;
    }

    const plates = [25, 20, 15, 10, 5, 2.5, 1.25];
    const result = [];
    let remaining = weightPerSide;

    plates.forEach(plate => {
        const count = Math.floor(remaining / plate);
        if (count > 0) {
            result.push({ weight: plate, count: count });
            remaining -= plate * count;
        }
    });

    const resultContainer = document.getElementById('plate-result');
    resultContainer.innerHTML = `
        <h4>片側に必要なプレート:</h4>
        ${result.map(r => `
            <div class="plate-item">
                <span>${r.weight}kg プレート</span>
                <span><strong>${r.count}枚</strong></span>
            </div>
        `).join('')}
        ${remaining > 0 ? `<p style="color: var(--warning-color); margin-top: 0.5rem;">※ ${remaining.toFixed(2)}kg の誤差があります</p>` : ''}
    `;
}

function setTimerSeconds(seconds) {
    AppState.timerSeconds = seconds;
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const minutes = Math.floor(AppState.timerSeconds / 60);
    const seconds = AppState.timerSeconds % 60;
    document.getElementById('timer-display').textContent =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function startTimer() {
    if (AppState.timerRunning) return;

    if (AppState.timerSeconds === 0) {
        showNotification('タイマーをセットしてください', 'error');
        return;
    }

    AppState.timerRunning = true;
    AppState.timerInterval = setInterval(() => {
        AppState.timerSeconds--;
        updateTimerDisplay();

        if (AppState.timerSeconds <= 0) {
            pauseTimer();
            showNotification('レスト完了！次のセットへ', 'success');
            // ブラウザ通知（許可されている場合）
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('TrainMax Pro', {
                    body: 'レスト時間が終了しました！',
                    icon: '/icon.png'
                });
            }
        }
    }, 1000);

    showNotification('タイマー開始', 'success');
}

function pauseTimer() {
    AppState.timerRunning = false;
    if (AppState.timerInterval) {
        clearInterval(AppState.timerInterval);
        AppState.timerInterval = null;
    }
}

function resetTimer() {
    pauseTimer();
    AppState.timerSeconds = 0;
    updateTimerDisplay();
}

function calculate1RMUtility() {
    const weight = parseFloat(document.getElementById('calc-weight').value);
    const reps = parseInt(document.getElementById('calc-reps').value);

    if (!weight || !reps) {
        showNotification('重量とレップ数を入力してください', 'error');
        return;
    }

    if (reps < 1 || reps > 12) {
        showNotification('レップ数は1〜12の範囲で入力してください', 'error');
        return;
    }

    const oneRM = calculate1RM(weight, reps);

    // 各パーセンテージでの重量を計算
    const percentages = [100, 95, 90, 85, 80, 75, 70, 65, 60];

    const resultContainer = document.getElementById('one-rm-result');
    resultContainer.innerHTML = `
        <h4>推定1RM: ${oneRM.toFixed(1)} kg</h4>
        <table class="rm-table">
            <thead>
                <tr>
                    <th>%</th>
                    <th>重量</th>
                    <th>推奨レップ</th>
                </tr>
            </thead>
            <tbody>
                ${percentages.map(pct => {
                    const w = oneRM * (pct / 100);
                    const repsRange = pct >= 90 ? '1-3' : pct >= 85 ? '3-5' : pct >= 70 ? '6-10' : '10-15';
                    return `
                        <tr>
                            <td>${pct}%</td>
                            <td>${w.toFixed(1)} kg</td>
                            <td>${repsRange}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

function saveBodyWeight() {
    const weight = parseFloat(document.getElementById('body-weight').value);
    const date = document.getElementById('body-weight-date').value;

    if (!weight || !date) {
        showNotification('体重と日付を入力してください', 'error');
        return;
    }

    AppState.bodyWeights.push({ weight, date, timestamp: new Date().toISOString() });
    AppState.bodyWeights.sort((a, b) => new Date(b.date) - new Date(a.date));

    saveDataToStorage();
    renderBodyWeightHistory();

    document.getElementById('body-weight').value = '';
    showNotification('体重を記録しました', 'success');
}

function renderBodyWeightHistory() {
    const container = document.getElementById('body-weight-history');

    if (AppState.bodyWeights.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); margin-top: 1rem;">記録がありません</p>';
        return;
    }

    container.innerHTML = AppState.bodyWeights.slice(0, 10).map(record => `
        <div class="weight-entry">
            <span>${formatDate(record.date)}</span>
            <strong>${record.weight} kg</strong>
        </div>
    `).join('');
}

// ========== 設定ビュー ==========
function initializeSettingsView() {
    document.getElementById('export-data-btn').addEventListener('click', exportData);
    document.getElementById('import-data-btn').addEventListener('click', () => {
        document.getElementById('import-file-input').click();
    });
    document.getElementById('import-file-input').addEventListener('change', importData);
    document.getElementById('clear-data-btn').addEventListener('click', clearAllData);

    updateDataSize();
}

function exportData() {
    const data = {
        workouts: AppState.workouts,
        templates: AppState.templates,
        bodyWeights: AppState.bodyWeights,
        exportDate: new Date().toISOString(),
        version: '1.0.0'
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trainmax-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showNotification('データをエクスポートしました', 'success');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);

            if (confirm('既存のデータは上書きされます。インポートを続行しますか？')) {
                AppState.workouts = data.workouts || [];
                AppState.templates = data.templates || [];
                AppState.bodyWeights = data.bodyWeights || [];

                saveDataToStorage();
                updateDashboard();
                populateAnalyticsExerciseSelect();
                renderBodyWeightHistory();

                showNotification('データをインポートしました', 'success');
            }
        } catch (error) {
            showNotification('ファイルの読み込みに失敗しました', 'error');
            console.error(error);
        }
    };
    reader.readAsText(file);

    // ファイル選択をリセット
    event.target.value = '';
}

function clearAllData() {
    const confirmation = prompt('本当に全データを削除しますか？この操作は取り消せません。削除する場合は「削除」と入力してください。');

    if (confirmation === '削除') {
        AppState.workouts = [];
        AppState.templates = [];
        AppState.bodyWeights = [];
        AppState.currentWorkout = {
            name: '',
            date: new Date().toISOString().split('T')[0],
            exercises: []
        };

        localStorage.removeItem('trainMaxData');

        updateDashboard();
        renderExerciseList();
        renderHistoryList();
        populateAnalyticsExerciseSelect();
        renderBodyWeightHistory();

        showNotification('全データを削除しました', 'success');
    }
}

function updateDataSize() {
    const data = JSON.stringify({
        workouts: AppState.workouts,
        templates: AppState.templates,
        bodyWeights: AppState.bodyWeights
    });

    const bytes = new Blob([data]).size;
    const kb = (bytes / 1024).toFixed(2);

    const sizeElement = document.getElementById('data-size');
    if (sizeElement) {
        sizeElement.textContent = `${kb} KB`;
    }
}

// ========== ヘルパー関数 ==========
function formatDate(dateString) {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}/${day}`;
}

function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    container.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            container.removeChild(notification);
        }, 300);
    }, 3000);
}

// ========== 通知権限をリクエスト ==========
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}
