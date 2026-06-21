import json
import os
from datetime import datetime, timedelta
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from models import db, User, MoodRecord, Diary, Meditation, Soundscape, Quote, CommunityPost, Like, TherapyReport
from config import Config

app = Flask(__name__)
app.config.from_object(Config)

CORS(app)
db.init_app(app)

def init_data():
    if not os.path.exists('./data'):
        os.makedirs('./data')
    
    with app.app_context():
        db.create_all()
        
        if Meditation.query.count() == 0:
            meditations = [
                {'title': '晨间唤醒', 'description': '用轻柔的音乐唤醒身体', 'duration': 5, 'category': '放松', 'audio_url': '', 'image_url': ''},
                {'title': '午间休息', 'description': '在繁忙的工作中找到片刻宁静', 'duration': 10, 'category': '减压', 'audio_url': '', 'image_url': ''},
                {'title': '睡前放松', 'description': '帮助你安然入睡', 'duration': 15, 'category': '助眠', 'audio_url': '', 'image_url': ''},
                {'title': '焦虑缓解', 'description': '深呼吸练习', 'duration': 8, 'category': '情绪', 'audio_url': '', 'image_url': ''},
                {'title': '专注提升', 'description': '帮助你集中注意力', 'duration': 12, 'category': '效率', 'audio_url': '', 'image_url': ''},
                {'title': '压力释放', 'description': '释放一天的压力', 'duration': 10, 'category': '减压', 'audio_url': '', 'image_url': ''},
            ]
            for m in meditations:
                meditation = Meditation(**m)
                db.session.add(meditation)
        
        if Soundscape.query.count() == 0:
            soundscapes = [
                {'title': '雨声', 'description': '轻柔的雨声伴你入眠', 'category': '自然', 'audio_url': '', 'image_url': ''},
                {'title': '森林', 'description': '森林中的鸟鸣和风声', 'category': '自然', 'audio_url': '', 'image_url': ''},
                {'title': '海浪', 'description': '海浪拍打沙滩的声音', 'category': '自然', 'audio_url': '', 'image_url': ''},
                {'title': '咖啡馆', 'description': '温馨的咖啡馆背景音', 'category': '环境', 'audio_url': '', 'image_url': ''},
                {'title': '白噪音', 'description': '均匀的白噪音帮助专注', 'category': '环境', 'audio_url': '', 'image_url': ''},
                {'title': '篝火', 'description': '温暖的篝火噼啪声', 'category': '氛围', 'audio_url': '', 'image_url': ''},
            ]
            for s in soundscapes:
                soundscape = Soundscape(**s)
                db.session.add(soundscape)
        
        if Quote.query.count() == 0:
            quotes = [
                {'content': '生活不是等待风暴过去，而是学会在雨中跳舞。', 'author': '维维安格林', 'category': '励志'},
                {'content': '你所浪费的今天，是昨天死去的人奢望的明天。', 'author': '哈佛校训', 'category': '时间'},
                {'content': '每一个不曾起舞的日子，都是对生命的辜负。', 'author': '尼采', 'category': '励志'},
                {'content': '心若没有栖息的地方，到哪里都是流浪。', 'author': '三毛', 'category': '心灵'},
                {'content': '世界上只有一种英雄主义，就是看清生活的真相之后依然热爱生活。', 'author': '罗曼罗兰', 'category': '励志'},
                {'content': '慢慢来，比较快。', 'author': '佚名', 'category': '心态'},
            ]
            for q in quotes:
                quote = Quote(**q)
                db.session.add(quote)
        
        if User.query.count() == 0:
            default_user = User(username='guest', email='guest@example.com')
            db.session.add(default_user)
        
        db.session.commit()

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})

@app.route('/api/users', methods=['POST'])
def create_user():
    data = request.get_json()
    if not data or 'username' not in data or 'email' not in data:
        return jsonify({'error': '缺少必要字段'}), 400
    
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': '用户名已存在'}), 400
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': '邮箱已存在'}), 400
    
    user = User(username=data['username'], email=data['email'])
    db.session.add(user)
    db.session.commit()
    
    return jsonify(user.to_dict()), 201

@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': '用户不存在'}), 404
    return jsonify(user.to_dict())

@app.route('/api/moods', methods=['POST'])
def record_mood():
    data = request.get_json()
    if not data or 'user_id' not in data or 'mood' not in data:
        return jsonify({'error': '缺少必要字段'}), 400
    
    mood_record = MoodRecord(
        user_id=data['user_id'],
        mood=data['mood'],
        note=data.get('note', '')
    )
    db.session.add(mood_record)
    db.session.commit()
    
    return jsonify(mood_record.to_dict()), 201

@app.route('/api/moods/<int:user_id>', methods=['GET'])
def get_moods(user_id):
    days = request.args.get('days', 30, type=int)
    since = datetime.utcnow() - timedelta(days=days)
    moods = MoodRecord.query.filter_by(user_id=user_id).filter(MoodRecord.created_at >= since).order_by(MoodRecord.created_at).all()
    return jsonify([m.to_dict() for m in moods])

@app.route('/api/diary', methods=['POST'])
def create_diary():
    data = request.get_json()
    if not data or 'user_id' not in data or 'title' not in data or 'content' not in data:
        return jsonify({'error': '缺少必要字段'}), 400
    
    diary = Diary(
        user_id=data['user_id'],
        title=data['title'],
        content=data['content'],
        mood=data.get('mood')
    )
    db.session.add(diary)
    db.session.commit()
    
    return jsonify(diary.to_dict()), 201

@app.route('/api/diary/<int:user_id>', methods=['GET'])
def get_diary_list(user_id):
    diaries = Diary.query.filter_by(user_id=user_id).order_by(Diary.created_at.desc()).all()
    return jsonify([d.to_dict() for d in diaries])

@app.route('/api/diary/detail/<int:diary_id>', methods=['GET'])
def get_diary_detail(diary_id):
    diary = Diary.query.get(diary_id)
    if not diary:
        return jsonify({'error': '日记不存在'}), 404
    return jsonify(diary.to_dict())

@app.route('/api/diary/<int:diary_id>', methods=['PUT'])
def update_diary(diary_id):
    diary = Diary.query.get(diary_id)
    if not diary:
        return jsonify({'error': '日记不存在'}), 404
    
    data = request.get_json()
    if 'title' in data:
        diary.title = data['title']
    if 'content' in data:
        diary.content = data['content']
    if 'mood' in data:
        diary.mood = data['mood']
    
    db.session.commit()
    return jsonify(diary.to_dict())

@app.route('/api/diary/<int:diary_id>', methods=['DELETE'])
def delete_diary(diary_id):
    diary = Diary.query.get(diary_id)
    if not diary:
        return jsonify({'error': '日记不存在'}), 404
    
    db.session.delete(diary)
    db.session.commit()
    return jsonify({'message': '删除成功'}), 200

@app.route('/api/meditations', methods=['GET'])
def get_meditations():
    category = request.args.get('category')
    if category:
        meditations = Meditation.query.filter_by(category=category).all()
    else:
        meditations = Meditation.query.all()
    return jsonify([m.to_dict() for m in meditations])

@app.route('/api/meditations/<int:meditation_id>', methods=['GET'])
def get_meditation(meditation_id):
    meditation = Meditation.query.get(meditation_id)
    if not meditation:
        return jsonify({'error': '冥想不存在'}), 404
    return jsonify(meditation.to_dict())

@app.route('/api/soundscapes', methods=['GET'])
def get_soundscapes():
    category = request.args.get('category')
    if category:
        soundscapes = Soundscape.query.filter_by(category=category).all()
    else:
        soundscapes = Soundscape.query.all()
    return jsonify([s.to_dict() for s in soundscapes])

@app.route('/api/soundscapes/<int:soundscape_id>', methods=['GET'])
def get_soundscape(soundscape_id):
    soundscape = Soundscape.query.get(soundscape_id)
    if not soundscape:
        return jsonify({'error': '白噪音不存在'}), 404
    return jsonify(soundscape.to_dict())

@app.route('/api/quotes', methods=['GET'])
def get_quotes():
    category = request.args.get('category')
    if category:
        quotes = Quote.query.filter_by(category=category).all()
    else:
        quotes = Quote.query.all()
    return jsonify([q.to_dict() for q in quotes])

@app.route('/api/quotes/random', methods=['GET'])
def get_random_quote():
    quote = Quote.query.order_by(db.func.random()).first()
    if not quote:
        return jsonify({'error': '没有名言'}), 404
    return jsonify(quote.to_dict())

@app.route('/api/community/posts', methods=['POST'])
def create_post():
    data = request.get_json()
    if not data or 'user_id' not in data or 'content' not in data:
        return jsonify({'error': '缺少必要字段'}), 400
    
    post = CommunityPost(
        user_id=data['user_id'],
        content=data['content'],
        mood=data.get('mood')
    )
    db.session.add(post)
    db.session.commit()
    
    return jsonify(post.to_dict()), 201

@app.route('/api/community/posts', methods=['GET'])
def get_posts():
    posts = CommunityPost.query.order_by(CommunityPost.created_at.desc()).limit(50).all()
    return jsonify([p.to_dict() for p in posts])

@app.route('/api/community/posts/<int:post_id>/like', methods=['POST'])
def like_post(post_id):
    data = request.get_json()
    if not data or 'user_id' not in data:
        return jsonify({'error': '缺少必要字段'}), 400
    
    post = CommunityPost.query.get(post_id)
    if not post:
        return jsonify({'error': '帖子不存在'}), 404
    
    existing_like = Like.query.filter_by(user_id=data['user_id'], post_id=post_id).first()
    if existing_like:
        return jsonify({'error': '已点赞'}), 400
    
    like = Like(user_id=data['user_id'], post_id=post_id)
    post.likes += 1
    db.session.add(like)
    db.session.commit()
    
    return jsonify({'likes': post.likes}), 200

@app.route('/api/report/<int:user_id>', methods=['GET'])
def get_report(user_id):
    period = request.args.get('period', 'week')
    
    if period == 'week':
        since = datetime.utcnow() - timedelta(days=7)
    elif period == 'month':
        since = datetime.utcnow() - timedelta(days=30)
    else:
        since = datetime.utcnow() - timedelta(days=7)
    
    moods = MoodRecord.query.filter_by(user_id=user_id).filter(MoodRecord.created_at >= since).all()
    if not moods:
        return jsonify({'error': '暂无数据'}), 404
    
    avg_mood = sum(m.mood for m in moods) / len(moods)
    
    mood_trend = []
    for m in moods:
        mood_trend.append({'date': m.created_at.date().isoformat(), 'mood': m.mood})
    
    insights = ''
    if avg_mood >= 4:
        insights = '你的心情状态很好，继续保持积极的心态！'
    elif avg_mood >= 3:
        insights = '你的心情状态一般，建议多进行冥想和放松练习。'
    else:
        insights = '你的心情状态较低落，建议寻求专业帮助或与朋友倾诉。'
    
    report = TherapyReport(
        user_id=user_id,
        period=period,
        avg_mood=round(avg_mood, 2),
        mood_trend=json.dumps(mood_trend),
        insights=insights
    )
    db.session.add(report)
    db.session.commit()
    
    result = report.to_dict()
    result['mood_trend'] = mood_trend
    return jsonify(result)

@app.route('/')
def index():
    return send_from_directory(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../dist'), 'index.html')

@app.route('/<path:path>')
def static_files(path):
    return send_from_directory(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../dist'), path)

if __name__ == '__main__':
    init_data()
    app.run(host='0.0.0.0', port=7860, debug=False)
