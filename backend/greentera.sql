-- GreenTera Database Schema
-- Created for PHPMyAdmin MySQL Database

CREATE DATABASE IF NOT EXISTS greentera CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE greentera;

-- Table structure for table `users`
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `points` int(11) DEFAULT 0,
  `level` varchar(50) DEFAULT 'Bronze',
  `total_waste` decimal(10,2) DEFAULT 0.00,
  `trees_grown` int(11) DEFAULT 0,
  `eco_xp` int(11) DEFAULT 0,
  `tree_stage` varchar(50) DEFAULT 'seed',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `waste_deposits`
CREATE TABLE IF NOT EXISTS `waste_deposits` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `waste_type` varchar(100) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `points_earned` int(11) NOT NULL,
  `deposit_date` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `deposit_date` (`deposit_date`),
  CONSTRAINT `waste_deposits_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `vouchers`
CREATE TABLE IF NOT EXISTS `vouchers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `voucher_type` varchar(100) NOT NULL,
  `voucher_code` varchar(100) NOT NULL,
  `points_used` int(11) NOT NULL,
  `nominal` int(11) NOT NULL,
  `redeemed` tinyint(1) DEFAULT 0,
  `redeem_date` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `voucher_code` (`voucher_code`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `vouchers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `education_articles`
CREATE TABLE IF NOT EXISTS `education_articles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `category` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `education_quizzes`
CREATE TABLE IF NOT EXISTS `education_quizzes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `question` text NOT NULL,
  `options` text NOT NULL,
  `correct_answer` varchar(255) NOT NULL,
  `points_reward` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `user_quests`
CREATE TABLE IF NOT EXISTS `user_quests` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `quest_type` varchar(100) NOT NULL,
  `quest_target` int(11) NOT NULL,
  `current_progress` int(11) DEFAULT 0,
  `completed` tinyint(1) DEFAULT 0,
  `reward_points` int(11) NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `completed_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `user_quests_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table structure for table `tree_growth_history`
CREATE TABLE IF NOT EXISTS `tree_growth_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `tree_stage` varchar(50) NOT NULL,
  `eco_xp` int(11) NOT NULL,
  `growth_date` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `tree_growth_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data for education_articles
INSERT IGNORE INTO `education_articles` (`id`, `title`, `content`, `category`) VALUES
(1, 'Cara Memilah Sampah yang Benar', 'Pemilahan sampah adalah langkah pertama yang penting dalam pengelolaan sampah. Pisahkan sampah organik, anorganik, dan B3 (Bahan Berbahaya dan Beracun). Sampah organik dapat diolah menjadi kompos, sedangkan sampah anorganik dapat didaur ulang.\n\nLangkah-langkah pemilahan sampah:\n1. Sampah Organik: sisa makanan, daun, sayuran, buah-buahan\n2. Sampah Anorganik: plastik, kertas, logam, kaca\n3. Sampah B3: baterai, lampu neon, obat kadaluarsa\n\nDengan memilah sampah, kita membantu mengurangi beban TPA dan mendukung daur ulang.', 'Pemilahan Sampah'),
(2, 'Dampak Sampah Plastik terhadap Lingkungan', 'Sampah plastik membutuhkan waktu ratusan tahun untuk terurai. Plastik yang terbuang ke laut dapat merusak ekosistem laut dan membahayakan hewan laut. Kurangi penggunaan plastik sekali pakai dan gunakan alternatif yang lebih ramah lingkungan.\n\nDampak sampah plastik:\n- Pencemaran air tanah dan laut\n- Membahayakan hewan laut yang memakan plastik\n- Mikroplastik yang masuk ke rantai makanan\n- Kerusakan ekosistem\n\nTips mengurangi sampah plastik:\n- Gunakan tas belanja reusable\n- Bawa botol minum sendiri\n- Hindari sedotan plastik\n- Pilih produk dengan kemasan minimal', 'Dampak Lingkungan'),
(3, 'Bahaya Minyak Jelantah bagi Kesehatan', 'Minyak jelantah yang digunakan berulang kali dapat menghasilkan senyawa karsinogenik yang berbahaya bagi kesehatan. Jangan gunakan minyak jelantah lebih dari 2-3 kali penggorengan. Buang minyak jelantah dengan benar, jangan dibuang ke saluran air.\n\nBahaya minyak jelantah:\n- Menghasilkan senyawa radikal bebas\n- Meningkatkan risiko kanker\n- Menyumbat pembuluh darah\n- Menurunkan nilai gizi makanan\n\nCara membuang minyak jelantah yang benar:\n- Dinginkan minyak terlebih dahulu\n- Tuang ke wadah tertutup\n- Bawa ke bank minyak jelantah atau titik pengumpulan', 'Kesehatan'),
(4, 'Manfaat Daur Ulang Sampah', 'Daur ulang sampah memiliki banyak manfaat bagi lingkungan dan ekonomi. Dengan mendaur ulang, kita menghemat energi, mengurangi polusi, dan menciptakan lapangan kerja.\n\nManfaat daur ulang:\n- Menghemat sumber daya alam\n- Mengurangi emisi gas rumah kaca\n- Menghemat energi\n- Menciptakan produk baru yang bermanfaat\n- Mengurangi jumlah sampah di TPA\n\nJenis sampah yang bisa didaur ulang:\n- Kertas dan karton\n- Plastik (botol, kemasan)\n- Logam (kaleng, aluminium)\n- Kaca (botol, gelas)', 'Daur Ulang'),
(5, 'Teknik Pengomposan Sampah Organik', 'Pengomposan adalah proses alami mengubah sampah organik menjadi pupuk yang kaya nutrisi. Kompos dapat digunakan untuk menyuburkan tanaman dan mengurangi ketergantungan pada pupuk kimia.\n\nBahan yang bisa dikompos:\n- Sisa sayuran dan buah\n- Daun kering\n- Potongan rumput\n- Kulit telur\n- Ampas kopi dan teh\n\nLangkah pengomposan sederhana:\n1. Siapkan wadah komposter\n2. Campur bahan hijau dan coklat\n3. Aduk secara berkala\n4. Jaga kelembaban\n5. Tunggu 2-3 bulan hingga matang', 'Pengomposan');

-- Insert sample data for education_quizzes
INSERT IGNORE INTO `education_quizzes` (`id`, `question`, `options`, `correct_answer`, `points_reward`) VALUES
(1, 'Manakah yang termasuk sampah organik?', '[\"Plastik kemasan\", \"Kaleng minuman\", \"Sisa makanan\", \"Kaca botol\"]', 'Sisa makanan', 10),
(2, 'Berapa lama sampah plastik dapat terurai?', '[\"5-10 tahun\", \"50-100 tahun\", \"100-500 tahun\", \"Tidak dapat terurai\"]', '100-500 tahun', 15),
(3, 'Apa bahaya menggunakan minyak jelantah berulang kali?', '[\"Menghemat biaya\", \"Menghasilkan senyawa karsinogenik\", \"Memperbaiki rasa makanan\", \"Tidak ada bahaya\"]', 'Menghasilkan senyawa karsinogenik', 10),
(4, 'Manakah yang BUKAN termasuk manfaat daur ulang?', '[\"Menghemat energi\", \"Mengurangi polusi\", \"Menambah jumlah TPA\", \"Menjaga sumber daya alam\"]', 'Menambah jumlah TPA', 12),
(5, 'Apa yang harus dilakukan dengan sampah B3?', '[\"Dibuang sembarangan\", \"Dikubur di tanah\", \"Dibawa ke TPS terdekat\", \"Dibuang di tempat khusus B3\"]', 'Dibuang di tempat khusus B3', 15),
(6, 'Berapa kali maksimal penggunaan minyak goreng?', '[\"1-2 kali\", \"2-3 kali\", \"5-6 kali\", \"Tidak terbatas\"]', '2-3 kali', 10),
(7, 'Manakah yang termasuk sampah anorganik?', '[\"Daun kering\", \"Sisa nasi\", \"Botol plastik\", \"Kulit buah\"]', 'Botol plastik', 8),
(8, 'Apa tujuan utama pemilahan sampah?', '[\"Memperbanyak sampah\", \"Memudahkan daur ulang\", \"Membuat TPA penuh\", \"Tidak ada tujuan\"]', 'Memudahkan daur ulang', 10);

-- Insert sample user for testing (password: user123)
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `password`, `location`, `points`, `level`, `total_waste`, `trees_grown`, `eco_xp`, `tree_stage`) VALUES
(1, 'User Demo', 'user@demo.com', 'ec6ef230f1828039ee794566b9c58adc', 'Jakarta', 150, 'Silver', 25.50, 2, 350, 'small');

-- Insert sample waste deposits
INSERT IGNORE INTO `waste_deposits` (`id`, `user_id`, `waste_type`, `amount`, `points_earned`, `deposit_date`) VALUES
(1, 1, 'plastic', 2.50, 25, '2024-01-15 10:30:00'),
(2, 1, 'organic', 1.20, 6, '2024-01-16 14:20:00'),
(3, 1, 'metal', 0.80, 12, '2024-01-17 09:15:00'),
(4, 1, 'paper', 1.50, 12, '2024-01-18 16:45:00'),
(5, 1, 'plastic', 3.00, 30, '2024-01-19 11:30:00');

-- Insert sample vouchers
INSERT IGNORE INTO `vouchers` (`id`, `user_id`, `voucher_type`, `voucher_code`, `points_used`, `nominal`, `redeemed`, `redeem_date`) VALUES
(1, 1, 'pulsa_10k', 'VCH001ABC', 100, 10000, 1, '2024-01-10 13:20:00'),
(2, 1, 'pulsa_20k', 'VCH002DEF', 200, 20000, 0, '2024-01-18 15:30:00');

-- Insert sample tree growth history
INSERT IGNORE INTO `tree_growth_history` (`id`, `user_id`, `tree_stage`, `eco_xp`, `growth_date`) VALUES
(1, 1, 'seed', 0, '2024-01-01 08:00:00'),
(2, 1, 'sprout', 150, '2024-01-05 10:30:00'),
(3, 1, 'small', 350, '2024-01-15 14:20:00');

-- Insert sample user quests
INSERT IGNORE INTO `user_quests` (`id`, `user_id`, `quest_type`, `quest_target`, `current_progress`, `completed`, `reward_points`, `created_at`, `completed_at`) VALUES
(1, 1, 'daily_deposit', 3, 3, 1, 20, '2024-01-15 00:00:00', '2024-01-17 16:00:00'),
(2, 1, 'weekly_plastic', 5, 5, 1, 50, '2024-01-15 00:00:00', '2024-01-19 12:00:00'),
(3, 1, 'streak_7days', 7, 5, 0, 100, '2024-01-15 00:00:00', NULL);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_points ON users(points);
CREATE INDEX IF NOT EXISTS idx_waste_deposits_user_date ON waste_deposits(user_id, deposit_date);
CREATE INDEX IF NOT EXISTS idx_vouchers_user_redeem ON vouchers(user_id, redeemed);
CREATE INDEX IF NOT EXISTS idx_education_articles_category ON education_articles(category);
CREATE INDEX IF NOT EXISTS idx_user_quests_user_completed ON user_quests(user_id, completed);

-- Create views for common queries
CREATE OR REPLACE VIEW user_leaderboard AS
SELECT 
    id,
    name,
    points,
    level,
    total_waste,
    trees_grown,
    RANK() OVER (ORDER BY points DESC) as rank_position
FROM users
ORDER BY points DESC;

CREATE OR REPLACE VIEW monthly_deposits AS
SELECT 
    u.id as user_id,
    u.name,
    COUNT(wd.id) as deposit_count,
    COALESCE(SUM(wd.amount), 0) as total_amount,
    COALESCE(SUM(wd.points_earned), 0) as total_points
FROM users u
LEFT JOIN waste_deposits wd ON u.id = wd.user_id 
    AND MONTH(wd.deposit_date) = MONTH(CURRENT_DATE())
    AND YEAR(wd.deposit_date) = YEAR(CURRENT_DATE())
GROUP BY u.id, u.name;

-- Create stored procedure for claiming tree bonus
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS ClaimTreeBonus(IN user_id INT)
BEGIN
    DECLARE user_eco_xp INT;
    DECLARE user_tree_stage VARCHAR(50);
    DECLARE user_trees_grown INT;
    DECLARE bonus_points INT DEFAULT 200;
    
    -- Get user current eco_xp and tree_stage
    SELECT eco_xp, tree_stage, trees_grown 
    INTO user_eco_xp, user_tree_stage, user_trees_grown
    FROM users 
    WHERE id = user_id;
    
    -- Check if tree is ready for claiming
    IF user_eco_xp >= 1000 AND user_tree_stage != 'seed' THEN
        -- Update user data
        UPDATE users 
        SET points = points + bonus_points,
            trees_grown = trees_grown + 1,
            eco_xp = 0,
            tree_stage = 'seed'
        WHERE id = user_id;
        
        -- Record tree growth history
        INSERT INTO tree_growth_history (user_id, tree_stage, eco_xp)
        VALUES (user_id, 'completed', user_eco_xp);
        
        SELECT 1 as success, bonus_points as bonus_points, (user_trees_grown + 1) as trees_grown;
    ELSE
        SELECT 0 as success, 'Pohon belum siap dipanen' as message;
    END IF;
END//
DELIMITER ;

-- Create stored procedure for waste deposit
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS ProcessWasteDeposit(
    IN p_user_id INT,
    IN p_waste_type VARCHAR(100),
    IN p_amount DECIMAL(10,2),
    IN p_is_scan BOOLEAN
)
BEGIN
    DECLARE points_per_unit INT;
    DECLARE points_earned INT;
    DECLARE new_level VARCHAR(50);
    DECLARE new_tree_stage VARCHAR(50);
    DECLARE user_total_points INT;
    DECLARE user_eco_xp INT;
    DECLARE tree_ready BOOLEAN DEFAULT FALSE;
    
    -- Determine points based on waste type
    CASE p_waste_type
        WHEN 'organic' THEN SET points_per_unit = 5;
        WHEN 'plastic' THEN SET points_per_unit = 10;
        WHEN 'metal' THEN SET points_per_unit = 15;
        WHEN 'paper' THEN SET points_per_unit = 8;
        ELSE SET points_per_unit = 0;
    END CASE;
    
    SET points_earned = points_per_unit * p_amount;
    
    -- Insert waste deposit record
    INSERT INTO waste_deposits (user_id, waste_type, amount, points_earned)
    VALUES (p_user_id, p_waste_type, p_amount, points_earned);
    
    -- Update user points and total waste
    UPDATE users 
    SET points = points + points_earned,
        total_waste = total_waste + p_amount,
        eco_xp = eco_xp + (points_earned * 2)
    WHERE id = p_user_id;
    
    -- Get updated user data
    SELECT points, eco_xp INTO user_total_points, user_eco_xp
    FROM users WHERE id = p_user_id;
    
    -- Update user level based on points
    IF user_total_points >= 1000 THEN
        SET new_level = 'Gold';
    ELSEIF user_total_points >= 500 THEN
        SET new_level = 'Silver';
    ELSE
        SET new_level = 'Bronze';
    END IF;
    
    -- Update tree stage based on eco_xp
    IF user_eco_xp >= 800 THEN
        SET new_tree_stage = 'large';
    ELSEIF user_eco_xp >= 600 THEN
        SET new_tree_stage = 'medium';
    ELSEIF user_eco_xp >= 400 THEN
        SET new_tree_stage = 'small';
    ELSEIF user_eco_xp >= 200 THEN
        SET new_tree_stage = 'sprout';
    ELSE
        SET new_tree_stage = 'seed';
    END IF;
    
    -- Update user level and tree stage
    UPDATE users 
    SET level = new_level, tree_stage = new_tree_stage
    WHERE id = p_user_id;
    
    -- Check if tree is ready for claiming
    IF user_eco_xp >= 1000 AND new_tree_stage != 'seed' THEN
        SET tree_ready = TRUE;
    END IF;
    
    -- Return results
    SELECT 
        1 as success,
        points_earned as points_earned,
        tree_ready as tree_ready,
        new_level as new_level,
        new_tree_stage as new_tree_stage;
        
END//
DELIMITER ;

-- Create event for resetting daily quests (runs daily at midnight)
DELIMITER //
CREATE EVENT IF NOT EXISTS ResetDailyQuests
ON SCHEDULE EVERY 1 DAY
STARTS TIMESTAMP(CURRENT_DATE, '00:00:00')
DO
BEGIN
    -- Reset or create daily quests for all users
    INSERT INTO user_quests (user_id, quest_type, quest_target, current_progress, completed, reward_points)
    SELECT 
        id,
        'daily_deposit',
        3,
        0,
        0,
        20
    FROM users
    ON DUPLICATE KEY UPDATE
        current_progress = 0,
        completed = 0,
        created_at = CURRENT_TIMESTAMP,
        completed_at = NULL;
END//
DELIMITER ;

-- Create event for resetting weekly quests (runs every Monday at 00:00)
DELIMITER //
CREATE EVENT IF NOT EXISTS ResetWeeklyQuests
ON SCHEDULE EVERY 1 WEEK
STARTS TIMESTAMP(CURRENT_DATE, '00:00:00')
DO
BEGIN
    -- Reset or create weekly quests for all users
    INSERT INTO user_quests (user_id, quest_type, quest_target, current_progress, completed, reward_points)
    SELECT 
        id,
        'weekly_plastic',
        5,
        0,
        0,
        50
    FROM users
    ON DUPLICATE KEY UPDATE
        current_progress = 0,
        completed = 0,
        created_at = CURRENT_TIMESTAMP,
        completed_at = NULL;
        
    INSERT INTO user_quests (user_id, quest_type, quest_target, current_progress, completed, reward_points)
    SELECT 
        id,
        'streak_7days',
        7,
        0,
        0,
        100
    FROM users
    ON DUPLICATE KEY UPDATE
        current_progress = 0,
        completed = 0,
        created_at = CURRENT_TIMESTAMP,
        completed_at = NULL;
END//
DELIMITER ;

-- Create triggers for automatic actions

-- Trigger to update quest progress when waste is deposited
DELIMITER //
CREATE TRIGGER IF NOT EXISTS UpdateQuestsAfterDeposit
AFTER INSERT ON waste_deposits
FOR EACH ROW
BEGIN
    -- Update daily deposit quest
    UPDATE user_quests 
    SET current_progress = current_progress + 1
    WHERE user_id = NEW.user_id 
        AND quest_type = 'daily_deposit' 
        AND completed = 0
        AND DATE(created_at) = CURDATE();
    
    -- Update weekly plastic quest if waste type is plastic
    IF NEW.waste_type = 'plastic' THEN
        UPDATE user_quests 
        SET current_progress = current_progress + 1
        WHERE user_id = NEW.user_id 
            AND quest_type = 'weekly_plastic' 
            AND completed = 0
            AND YEARWEEK(created_at) = YEARWEEK(CURDATE());
    END IF;
    
    -- Check and complete quests if targets are reached
    UPDATE user_quests 
    SET completed = 1,
        completed_at = CURRENT_TIMESTAMP
    WHERE user_id = NEW.user_id 
        AND completed = 0
        AND current_progress >= quest_target;
        
    -- Award points for completed quests
    UPDATE users u
    JOIN user_quests uq ON u.id = uq.user_id
    SET u.points = u.points + uq.reward_points
    WHERE uq.user_id = NEW.user_id 
        AND uq.completed = 1
        AND uq.completed_at >= NEW.deposit_date;
END//
DELIMITER ;

-- Trigger to record tree stage changes
DELIMITER //
CREATE TRIGGER IF NOT EXISTS RecordTreeGrowth
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    IF OLD.tree_stage != NEW.tree_stage THEN
        INSERT INTO tree_growth_history (user_id, tree_stage, eco_xp)
        VALUES (NEW.id, NEW.tree_stage, NEW.eco_xp);
    END IF;
END//
DELIMITER ;

-- Grant necessary privileges (adjust as needed for your environment)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON greentera.* TO 'your_username'@'localhost';

-- Flush privileges to apply changes
FLUSH PRIVILEGES;

-- Display completion message
SELECT 'GreenTera Database has been successfully created and populated!' as message;