from flask import Flask, render_template, request, jsonify

# 初始化Flask应用
app = Flask(__name__)

# --- 模拟数据库 ---
# 在敏捷开发原型阶段，我们用Python字典来模拟数据库，避免复杂的数据库配置
# 1. 垃圾分类数据
garbage_data = {
    "香蕉皮": "厨余垃圾", "剩饭剩菜": "厨余垃圾", "果皮": "厨余垃圾",
    "废电池": "有害垃圾", "过期药品": "有害垃圾", "荧光灯管": "有害垃圾",
    "塑料瓶": "可回收物", "废纸": "可回收物", "玻璃瓶": "可回收物", "易拉罐": "可回收物",
    "旧衣服": "可回收物", "快递纸箱": "可回收物",
    "餐巾纸": "其他垃圾", "烟头": "其他垃圾", "一次性餐具": "其他垃圾", "尘土": "其他垃圾"
}

# 2. 用户积分数据
user_points = {
    "聂**": 120,
    "徐**": 95,
    "田**": 80,
    "王**": 50,
    "赵**": 15
}
# --- 模拟数据库结束 ---


# 路由：主页
@app.route('/')
def index():
    """渲染主页面 index.html"""
    return render_template('index.html')

# API接口：查询垃圾分类
@app.route('/query', methods=['POST'])
def query_garbage():
    """接收前端发来的物品名称，返回其分类"""
    data = request.get_json()
    item_name = data.get('item', '').strip()
    
    # 在我们的模拟数据库中查找
    category = garbage_data.get(item_name, "未知物品，请检查输入或联系管理员")
    
    return jsonify({'category': category})

# API接口：分类打卡（增加积分）
@app.route('/report', methods=['POST'])
def report_classification():
    """接收用户名，为其增加积分"""
    data = request.get_json()
    username = data.get('username', '').strip()
    
    if not username:
        return jsonify({'success': False, 'message': '用户名不能为空'}), 400

    # 如果用户已存在，积分+5；如果不存在，创建新用户，积分为5
    user_points[username] = user_points.get(username, 0) + 5
    
    return jsonify({
        'success': True, 
        'username': username, 
        'new_points': user_points[username]
    })

# API接口：获取积分排行榜
@app.route('/leaderboard', methods=['GET'])
def get_leaderboard():
    """返回积分排序后的用户列表"""
    # 将字典按值（积分）降序排序
    sorted_users = sorted(user_points.items(), key=lambda item: item[1], reverse=True)
    
    # 只返回前10名
    return jsonify(sorted_users[:10])


# 启动应用
if __name__ == '__main__':
    # debug=True 可以在修改代码后自动重启服务
    app.run(debug=True)
