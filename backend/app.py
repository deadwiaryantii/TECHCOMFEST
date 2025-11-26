from flask import Flask, request, jsonify, session, g, render_template, send_from_directory
from flask_cors import CORS
import sqlite3
import os
import json
from datetime import datetime, timedelta
import hashlib
import uuid

app = Flask(__name__, static_folder='../frontend', template_folder='../frontend')
app.secret_key = 'greentera_secret_key'
CORS(app, supports_credentials=True)

DATABASE = 'greentera.db'

def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        db.row_factory = sqlite3.Row
    return db

@app.teardown_appcontext
def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()

def init_db():
    with app.app_context():
        db = get_db()
        
        db.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                location TEXT,
                points INTEGER DEFAULT 0,
                level TEXT DEFAULT 'Bronze',
                total_waste REAL DEFAULT 0,
                trees_grown INTEGER DEFAULT 0,
                eco_xp INTEGER DEFAULT 0,
                tree_stage TEXT DEFAULT 'seed',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        db.execute('''
            CREATE TABLE IF NOT EXISTS waste_deposits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                waste_type TEXT NOT NULL,
                amount REAL NOT NULL,
                points_earned INTEGER NOT NULL,
                deposit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        db.execute('''
            CREATE TABLE IF NOT EXISTS vouchers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                voucher_type TEXT NOT NULL,
                voucher_code TEXT UNIQUE NOT NULL,
                points_used INTEGER NOT NULL,
                nominal INTEGER NOT NULL,
                redeemed BOOLEAN DEFAULT 0,
                redeem_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        db.execute('''
            CREATE TABLE IF NOT EXISTS education_articles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                category TEXT NOT NULL
            )
        ''')
        
        db.execute('''
            CREATE TABLE IF NOT EXISTS education_quizzes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                question TEXT NOT NULL,
                options TEXT NOT NULL,
                correct_answer TEXT NOT NULL,
                points_reward INTEGER NOT NULL
            )
        ''')
        
        cursor = db.cursor()
        
        cursor.execute("SELECT COUNT(*) FROM education_articles")
        if cursor.fetchone()[0] == 0:
            cursor.executemany(
                "INSERT INTO education_articles (title, content, category) VALUES (?, ?, ?)",
                [
                    ('Cara Memilah Sampah yang Benar', 'Pemilahan sampah adalah langkah pertama yang penting dalam pengelolaan sampah. Pisahkan sampah organik, anorganik, dan B3 (Bahan Berbahaya dan Beracun). Sampah organik dapat diolah menjadi kompos, sedangkan sampah anorganik dapat didaur ulang.', 'Pemilahan Sampah'),
                    ('Dampak Sampah Plastik terhadap Lingkungan', 'Sampah plastik membutuhkan waktu ratusan tahun untuk terurai. Plastik yang terbuang ke laut dapat merusak ekosistem laut dan membahayakan hewan laut. Kurangi penggunaan plastik sekali pakai dan gunakan alternatif yang lebih ramah lingkungan.', 'Dampak Lingkungan'),
                    ('Bahaya Minyak Jelantah bagi Kesehatan', 'Minyak jelantah yang digunakan berulang kali dapat menghasilkan senyawa karsinogenik yang berbahaya bagi kesehatan. Jangan gunakan minyak jelantah lebih dari 2-3 kali penggorengan. Buang minyak jelantah dengan benar, jangan dibuang ke saluran air.', 'Kesehatan')
                ]
            )
        
        cursor.execute("SELECT COUNT(*) FROM education_quizzes")
        if cursor.fetchone()[0] == 0:
            cursor.executemany(
                "INSERT INTO education_quizzes (question, options, correct_answer, points_reward) VALUES (?, ?, ?, ?)",
                [
                    ('Manakah yang termasuk sampah organik?', '["Plastik kemasan", "Kaleng minuman", "Sisa makanan", "Kaca botol"]', 'Sisa makanan', 10),
                    ('Berapa lama sampah plastik dapat terurai?', '["5-10 tahun", "50-100 tahun", "100-500 tahun", "Tidak dapat terurai"]', '100-500 tahun', 15),
                    ('Apa bahaya menggunakan minyak jelantah berulang kali?', '["Menghemat biaya", "Menghasilkan senyawa karsinogenik", "Memperbaiki rasa makanan", "Tidak ada bahaya"]', 'Menghasilkan senyawa karsinogenik', 10)
                ]
            )
        
        db.commit()

# Serve static files
@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory(app.static_folder, filename)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    location = data.get('location')
    
    hashed_password = hashlib.sha256(password.encode()).hexdigest()
    
    db = get_db()
    cursor = db.cursor()
    
    try:
        cursor.execute(
            "INSERT INTO users (name, email, password, location, points, level, total_waste, trees_grown) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (name, email, hashed_password, location, 0, 'Bronze', 0, 0)
        )
        db.commit()
        return jsonify({'success': True, 'message': 'Registrasi berhasil'})
    except sqlite3.IntegrityError:
        return jsonify({'success': False, 'message': 'Email sudah terdaftar'})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    hashed_password = hashlib.sha256(password.encode()).hexdigest()
    
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ? AND password = ?", (email, hashed_password))
    user = cursor.fetchone()
    
    if user:
        session['user_id'] = user['id']
        return jsonify({
            'success': True, 
            'user': {
                'id': user['id'],
                'name': user['name'],
                'email': user['email'],
                'location': user['location'],
                'points': user['points'],
                'level': user['level'],
                'total_waste': user['total_waste'],
                'trees_grown': user['trees_grown']
            }
        })
    else:
        return jsonify({'success': False, 'message': 'Email atau password salah'})

@app.route('/api/user/profile', methods=['GET'])
def get_profile():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Belum login'})
    
    user_id = session['user_id']
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()
    
    if user:
        return jsonify({
            'success': True, 
            'user': {
                'id': user['id'],
                'name': user['name'],
                'email': user['email'],
                'location': user['location'],
                'points': user['points'],
                'level': user['level'],
                'total_waste': user['total_waste'],
                'trees_grown': user['trees_grown'],
                'eco_xp': user['eco_xp'],
                'tree_stage': user['tree_stage']
            }
        })
    else:
        return jsonify({'success': False, 'message': 'User tidak ditemukan'})

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Belum login'})
    
    user_id = session['user_id']
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()
    
    cursor.execute("""
        SELECT COUNT(*) as streak FROM (
            SELECT DISTINCT date(deposit_date) as deposit_day 
            FROM waste_deposits 
            WHERE user_id = ? 
            ORDER BY deposit_day DESC
            LIMIT 7
        ) WHERE deposit_day >= date('now', '-7 days')
    """, (user_id,))
    streak_result = cursor.fetchone()
    streak = streak_result['streak'] if streak_result else 0
    
    cursor.execute("""
        SELECT COUNT(*) as deposit_count, COALESCE(SUM(points_earned), 0) as points_earned 
        FROM waste_deposits 
        WHERE user_id = ? AND strftime('%Y-%m', deposit_date) = strftime('%Y-%m', 'now')
    """, (user_id,))
    monthly_data = cursor.fetchone()
    
    cursor.execute("SELECT COUNT(*) as voucher_count FROM vouchers WHERE user_id = ? AND redeemed = 0", (user_id,))
    voucher_data = cursor.fetchone()
    
    return jsonify({
        'success': True,
        'dashboard': {
            'points': user['points'],
            'level': user['level'],
            'total_waste': user['total_waste'],
            'trees_grown': user['trees_grown'],
            'streak': streak,
            'monthly_deposits': monthly_data['deposit_count'],
            'monthly_points': monthly_data['points_earned'],
            'available_vouchers': voucher_data['voucher_count'],
            'eco_xp': user['eco_xp'],
            'tree_stage': user['tree_stage']
        }
    })

@app.route('/api/waste/scan', methods=['POST'])
def scan_waste():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Belum login'})
    
    data = request.json
    waste_type = data.get('waste_type')
    amount = data.get('amount')
    user_id = session['user_id']
    
    waste_info = {
        'organic': {'name': 'Sampah Organik', 'points_per_unit': 5, 'category': 'organik'},
        'plastic': {'name': 'Sampah Plastik', 'points_per_unit': 10, 'category': 'anorganik plastik'},
        'metal': {'name': 'Sampah Logam', 'points_per_unit': 15, 'category': 'anorganik logam'},
        'paper': {'name': 'Sampah Kertas', 'points_per_unit': 8, 'category': 'anorganik kertas'}
    }
    
    if waste_type not in waste_info:
        return jsonify({'success': False, 'message': 'Jenis sampah tidak dikenali'})
    
    info = waste_info[waste_type]
    points_earned = info['points_per_unit'] * amount
    
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute(
        "INSERT INTO waste_deposits (user_id, waste_type, amount, points_earned) VALUES (?, ?, ?, ?)",
        (user_id, waste_type, amount, points_earned)
    )
    
    cursor.execute(
        "UPDATE users SET points = points + ?, total_waste = total_waste + ?, eco_xp = eco_xp + ? WHERE id = ?",
        (points_earned, amount, points_earned * 2, user_id)
    )
    
    cursor.execute("SELECT points FROM users WHERE id = ?", (user_id,))
    user_points = cursor.fetchone()['points']
    
    if user_points >= 1000:
        new_level = 'Gold'
    elif user_points >= 500:
        new_level = 'Silver'
    else:
        new_level = 'Bronze'
    
    cursor.execute("UPDATE users SET level = ? WHERE id = ?", (new_level, user_id))
    
    cursor.execute("SELECT eco_xp FROM users WHERE id = ?", (user_id,))
    user_data = cursor.fetchone()
    eco_xp = user_data['eco_xp']
    
    if eco_xp >= 800:
        new_stage = 'large'
    elif eco_xp >= 600:
        new_stage = 'medium'
    elif eco_xp >= 400:
        new_stage = 'small'
    elif eco_xp >= 200:
        new_stage = 'sprout'
    else:
        new_stage = 'seed'
    
    cursor.execute("UPDATE users SET tree_stage = ? WHERE id = ?", (new_stage, user_id))
    
    tree_ready = (eco_xp >= 1000 and new_stage != 'seed')
    
    db.commit()
    
    return jsonify({
        'success': True,
        'waste_info': info,
        'points_earned': points_earned,
        'tree_ready': tree_ready
    })

@app.route('/api/waste/deposit', methods=['POST'])
def manual_deposit():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Belum login'})
    
    data = request.json
    waste_type = data.get('waste_type')
    amount = data.get('amount')
    user_id = session['user_id']
    
    waste_info = {
        'organic': {'name': 'Sampah Organik', 'points_per_unit': 5},
        'plastic': {'name': 'Sampah Plastik', 'points_per_unit': 10},
        'metal': {'name': 'Sampah Logam', 'points_per_unit': 15},
        'paper': {'name': 'Sampah Kertas', 'points_per_unit': 8}
    }
    
    if waste_type not in waste_info:
        return jsonify({'success': False, 'message': 'Jenis sampah tidak dikenali'})
    
    info = waste_info[waste_type]
    points_earned = info['points_per_unit'] * amount
    
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute(
        "INSERT INTO waste_deposits (user_id, waste_type, amount, points_earned) VALUES (?, ?, ?, ?)",
        (user_id, waste_type, amount, points_earned)
    )
    
    cursor.execute(
        "UPDATE users SET points = points + ?, total_waste = total_waste + ?, eco_xp = eco_xp + ? WHERE id = ?",
        (points_earned, amount, points_earned * 2, user_id)
    )
    
    cursor.execute("SELECT points FROM users WHERE id = ?", (user_id,))
    user_points = cursor.fetchone()['points']
    
    if user_points >= 1000:
        new_level = 'Gold'
    elif user_points >= 500:
        new_level = 'Silver'
    else:
        new_level = 'Bronze'
    
    cursor.execute("UPDATE users SET level = ? WHERE id = ?", (new_level, user_id))
    
    cursor.execute("SELECT eco_xp FROM users WHERE id = ?", (user_id,))
    user_data = cursor.fetchone()
    eco_xp = user_data['eco_xp']
    
    if eco_xp >= 800:
        new_stage = 'large'
    elif eco_xp >= 600:
        new_stage = 'medium'
    elif eco_xp >= 400:
        new_stage = 'small'
    elif eco_xp >= 200:
        new_stage = 'sprout'
    else:
        new_stage = 'seed'
    
    cursor.execute("UPDATE users SET tree_stage = ? WHERE id = ?", (new_stage, user_id))
    
    tree_ready = (eco_xp >= 1000 and new_stage != 'seed')
    
    db.commit()
    
    return jsonify({
        'success': True,
        'points_earned': points_earned,
        'tree_ready': tree_ready
    })

@app.route('/api/waste/history', methods=['GET'])
def get_waste_history():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Belum login'})
    
    user_id = session['user_id']
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("""
        SELECT * FROM waste_deposits 
        WHERE user_id = ? 
        ORDER BY deposit_date DESC
        LIMIT 20
    """, (user_id,))
    
    deposits = []
    for row in cursor.fetchall():
        deposits.append({
            'id': row['id'],
            'waste_type': row['waste_type'],
            'amount': row['amount'],
            'points_earned': row['points_earned'],
            'deposit_date': row['deposit_date']
        })
    
    return jsonify({'success': True, 'deposits': deposits})

@app.route('/api/eco-tree/claim', methods=['POST'])
def claim_tree_bonus():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Belum login'})
    
    user_id = session['user_id']
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT eco_xp, tree_stage, trees_grown FROM users WHERE id = ?", (user_id,))
    user_data = cursor.fetchone()
    eco_xp = user_data['eco_xp']
    tree_stage = user_data['tree_stage']
    trees_grown = user_data['trees_grown']
    
    if eco_xp < 1000 or tree_stage == 'seed':
        return jsonify({'success': False, 'message': 'Pohon belum siap dipanen'})
    
    bonus_points = 200
    
    cursor.execute(
        "UPDATE users SET points = points + ?, trees_grown = trees_grown + 1, eco_xp = 0, tree_stage = 'seed' WHERE id = ?",
        (bonus_points, user_id)
    )
    
    db.commit()
    
    return jsonify({
        'success': True,
        'bonus_points': bonus_points,
        'trees_grown': trees_grown + 1
    })

@app.route('/api/education/articles', methods=['GET'])
def get_education_articles():
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT * FROM education_articles ORDER BY id")
    articles = []
    for row in cursor.fetchall():
        articles.append({
            'id': row['id'],
            'title': row['title'],
            'content': row['content'],
            'category': row['category']
        })
    
    return jsonify({'success': True, 'articles': articles})

@app.route('/api/education/quizzes', methods=['GET'])
def get_education_quizzes():
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT * FROM education_quizzes ORDER BY id")
    quizzes = []
    for row in cursor.fetchall():
        quizzes.append({
            'id': row['id'],
            'question': row['question'],
            'options': json.loads(row['options']),
            'correct_answer': row['correct_answer'],
            'points_reward': row['points_reward']
        })
    
    return jsonify({'success': True, 'quizzes': quizzes})

@app.route('/api/education/quiz/submit', methods=['POST'])
def submit_quiz():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Belum login'})
    
    data = request.json
    quiz_id = data.get('quiz_id')
    answer = data.get('answer')
    user_id = session['user_id']
    
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT * FROM education_quizzes WHERE id = ?", (quiz_id,))
    quiz = cursor.fetchone()
    
    if not quiz:
        return jsonify({'success': False, 'message': 'Kuis tidak ditemukan'})
    
    correct = (answer == quiz['correct_answer'])
    points_earned = quiz['points_reward'] if correct else 0
    
    if correct:
        cursor.execute("UPDATE users SET points = points + ? WHERE id = ?", (points_earned, user_id))
        db.commit()
    
    return jsonify({
        'success': True,
        'correct': correct,
        'points_earned': points_earned,
        'correct_answer': quiz['correct_answer']
    })

@app.route('/api/vouchers/redeem', methods=['POST'])
def redeem_voucher():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Belum login'})
    
    data = request.json
    voucher_type = data.get('voucher_type')
    user_id = session['user_id']
    
    voucher_config = {
        'pulsa_10k': {'nominal': 10000, 'points_required': 100},
        'pulsa_20k': {'nominal': 20000, 'points_required': 200},
        'pulsa_50k': {'nominal': 50000, 'points_required': 500}
    }
    
    if voucher_type not in voucher_config:
        return jsonify({'success': False, 'message': 'Jenis voucher tidak valid'})
    
    config = voucher_config[voucher_type]
    
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT points FROM users WHERE id = ?", (user_id,))
    user_points = cursor.fetchone()['points']
    
    if user_points < config['points_required']:
        return jsonify({'success': False, 'message': 'Poin tidak cukup'})
    
    cursor.execute(
        "UPDATE users SET points = points - ? WHERE id = ?",
        (config['points_required'], user_id)
    )
    
    voucher_code = str(uuid.uuid4())[:8].upper()
    
    cursor.execute(
        "INSERT INTO vouchers (user_id, voucher_type, voucher_code, points_used, nominal) VALUES (?, ?, ?, ?, ?)",
        (user_id, voucher_type, voucher_code, config['points_required'], config['nominal'])
    )
    
    db.commit()
    
    return jsonify({
        'success': True,
        'voucher_code': voucher_code,
        'nominal': config['nominal'],
        'points_used': config['points_required']
    })

@app.route('/api/vouchers/history', methods=['GET'])
def get_voucher_history():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Belum login'})
    
    user_id = session['user_id']
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("""
        SELECT * FROM vouchers 
        WHERE user_id = ? 
        ORDER BY redeem_date DESC
    """, (user_id,))
    
    vouchers = []
    for row in cursor.fetchall():
        vouchers.append({
            'id': row['id'],
            'voucher_type': row['voucher_type'],
            'voucher_code': row['voucher_code'],
            'points_used': row['points_used'],
            'nominal': row['nominal'],
            'redeem_date': row['redeem_date']
        })
    
    return jsonify({'success': True, 'vouchers': vouchers})

@app.route('/api/leaderboard', methods=['GET'])
def get_leaderboard():
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("""
        SELECT id, name, points, level, total_waste, trees_grown 
        FROM users 
        ORDER BY points DESC 
        LIMIT 10
    """)
    
    leaderboard = []
    for row in cursor.fetchall():
        leaderboard.append({
            'name': row['name'],
            'points': row['points'],
            'level': row['level'],
            'total_waste': row['total_waste'],
            'trees_grown': row['trees_grown']
        })
    
    return jsonify({'success': True, 'leaderboard': leaderboard})

if __name__ == '__main__':
    init_db()
    print("Database initialized successfully!")
    app.run(debug=True, host='0.0.0.0', port=5000)