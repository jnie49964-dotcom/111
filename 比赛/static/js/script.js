document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const queryBtn = document.getElementById('query-btn');
    const reportBtn = document.getElementById('report-btn');
    const itemInput = document.getElementById('item-input');
    const usernameInput = document.getElementById('username-input');
    const resultText = document.getElementById('result-text');
    const pointsFeedback = document.getElementById('points-feedback');
    const leaderboardList = document.getElementById('leaderboard-list');

    // --- 功能1：查询垃圾分类 ---
    queryBtn.addEventListener('click', async () => {
        const item = itemInput.value.trim();
        if (!item) {
            resultText.textContent = '请输入物品名称！';
            return;
        }

        try {
            const response = await fetch('/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ item: item })
            });
            const data = await response.json();
            resultText.textContent = `"${item}" 属于：${data.category}`;
        } catch (error) {
            resultText.textContent = '查询失败，请稍后再试。';
            console.error('Error:', error);
        }
    });

    // --- 功能2：打卡赚积分 ---
    reportBtn.addEventListener('click', async () => {
        const username = usernameInput.value.trim();
        if (!username) {
            pointsFeedback.textContent = '请输入你的昵称！';
            return;
        }

        try {
            const response = await fetch('/report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: username })
            });
            const data = await response.json();
            if (data.success) {
                pointsFeedback.textContent = `打卡成功！${data.username}，你现在的总积分是 ${data.new_points}！`;
                // 打卡成功后刷新排行榜
                fetchLeaderboard();
            } else {
                pointsFeedback.textContent = '打卡失败：' + data.message;
            }
        } catch (error) {
            pointsFeedback.textContent = '打卡失败，请稍后再试。';
            console.error('Error:', error);
        }
    });

    // --- 功能3：获取并显示排行榜 ---
    const fetchLeaderboard = async () => {
        try {
            const response = await fetch('/leaderboard');
            const data = await response.json();
            
            // 清空现有列表
            leaderboardList.innerHTML = '';
            
            // 填充新数据
            data.forEach((user, index) => {
                const li = document.createElement('li');
                const rank = index + 1;
                const emoji = ['🥇', '🥈', '🥉'][index] || ` ${rank}. `;
                
                li.innerHTML = `
                    <span>${emoji}<span class="username">${user[0]}</span></span>
                    <span class="points">${user[1]} 分</span>
                `;
                leaderboardList.appendChild(li);
            });
        } catch (error) {
            leaderboardList.innerHTML = '<li>无法加载排行榜...</li>';
            console.error('Error:', error);
        }
    };

    // 页面加载时自动获取一次排行榜
    fetchLeaderboard();
});
