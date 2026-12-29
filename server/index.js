const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const path = require('path');
const { pool } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const projectRoot = path.join(__dirname, '..');

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'SkillPass API is running.',
    database: process.env.DB_NAME || 'skillpass_db'
  });
});

app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required.'
      });
    }

    const emailValue = String(email).trim().toLowerCase();

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long.'
      });
    }

    const [existingUsers] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [emailValue]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        message: 'An account with this email already exists.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [String(name).trim(), emailValue, hashedPassword]
    );

    const userId = result.insertId;

    await pool.query(
      'INSERT INTO profiles (user_id, profile_completion) VALUES (?, ?)',
      [userId, 0]
    );

    res.status(201).json({
      message: 'User registered successfully.',
      user: {
        id: userId,
        name: String(name).trim(),
        email: emailValue
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      message: 'Unable to register user right now.'
    });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required.'
      });
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, password FROM users WHERE email = ?',
      [String(email).trim().toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    const user = rows[0];
    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    res.json({
      message: 'Login successful.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      message: 'Unable to login right now.'
    });
  }
});

app.get('/api/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const [userRows] = await pool.query(
      `SELECT u.id, u.name, u.email, p.phone, p.location, p.college, p.degree, p.year,
              p.target_role AS targetRole, p.bio, p.github, p.linkedin, p.profile_completion
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       WHERE u.id = ?`,
      [userId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ message: 'Profile not found.' });
    }

    res.json(userRows[0]);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Unable to fetch profile.' });
  }
});

app.put('/api/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const profileData = req.body || {};

    const profileFields = [
      'phone', 'location', 'college', 'degree', 'year', 'target_role', 'bio', 'github', 'linkedin', 'profile_completion'
    ];

    if (profileData.name || profileData.email) {
      await pool.query('UPDATE users SET name = ?, email = ? WHERE id = ?', [
        profileData.name || '',
        profileData.email || '',
        userId
      ]);
    }

    const profileValues = profileFields.map((field) => {
      if (field === 'profile_completion') {
        return profileData.profile_completion ?? 0;
      }
      return profileData[field] ?? null;
    });

    const [existingProfile] = await pool.query('SELECT id FROM profiles WHERE user_id = ?', [userId]);

    if (existingProfile.length > 0) {
      const updates = profileFields.map((field) => `${field} = ?`).join(', ');
      await pool.query(`UPDATE profiles SET ${updates} WHERE user_id = ?`, [...profileValues, userId]);
    } else {
      const insertFields = profileFields.map((field) => field).join(', ');
      const placeholders = profileFields.map(() => '?').join(', ');
      await pool.query(`INSERT INTO profiles (user_id, ${insertFields}) VALUES (?, ${placeholders})`, [userId, ...profileValues]);
    }

    res.json({ message: 'Profile updated successfully.' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Unable to update profile.' });
  }
});

app.get('/api/skills/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await pool.query(
      'SELECT * FROM skills WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    res.json(rows);
  } catch (error) {
    console.error('Get skills error:', error);
    res.status(500).json({ message: 'Unable to fetch skills.' });
  }
});

app.post('/api/skills', async (req, res) => {
  try {
    const { userId, name, category, level, confidence, verified } = req.body || {};

    if (!userId || !name || !category) {
      return res.status(400).json({ message: 'User, name and category are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO skills (user_id, name, category, level, confidence, verified) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, name, category, level || 'Intermediate', confidence || 0, !!verified]
    );

    res.status(201).json({
      message: 'Skill created successfully.',
      skillId: result.insertId
    });
  } catch (error) {
    console.error('Create skill error:', error);
    res.status(500).json({ message: 'Unable to create skill.' });
  }
});

app.get('/api/evidence/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await pool.query(
      'SELECT * FROM evidence WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    res.json(rows);
  } catch (error) {
    console.error('Get evidence error:', error);
    res.status(500).json({ message: 'Unable to fetch evidence.' });
  }
});

app.post('/api/evidence', async (req, res) => {
  try {
    const { userId, title, description, type, skill, link, verified } = req.body || {};

    if (!userId || !title || !skill) {
      return res.status(400).json({ message: 'User id, title and skill are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO evidence (user_id, title, description, type, skill, link, verified) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, title, description || '', type || 'project', skill, link || null, !!verified]
    );

    res.status(201).json({
      message: 'Evidence created successfully.',
      evidenceId: result.insertId
    });
  } catch (error) {
    console.error('Create evidence error:', error);
    res.status(500).json({ message: 'Unable to create evidence.' });
  }
});

app.get('/api/roles', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM roles ORDER BY id');
    res.json(rows);
  } catch (error) {
    console.error('Get roles error:', error);
    res.status(500).json({ message: 'Unable to fetch roles.' });
  }
});

app.get('/api/role-readiness/:userId/:roleId', async (req, res) => {
  try {
    const { userId, roleId } = req.params;

    const [roleRows] = await pool.query(
      'SELECT * FROM roles WHERE id = ?',
      [roleId]
    );

    if (roleRows.length === 0) {
      return res.status(404).json({ message: 'Role not found.' });
    }

    const [requiredSkills] = await pool.query(
      'SELECT skill_name FROM role_skills WHERE role_id = ?',
      [roleId]
    );

    const [userSkills] = await pool.query(
      'SELECT name, confidence, verified FROM skills WHERE user_id = ?',
      [userId]
    );

    const skillResults = requiredSkills.map((requiredSkill) => {
      const matchedSkill = userSkills.find((skill) =>
        skill.name.toLowerCase().trim() === requiredSkill.skill_name.toLowerCase().trim()
      );

      return {
        name: requiredSkill.skill_name,
        confidence: matchedSkill ? Number(matchedSkill.confidence) || 0 : 0,
        exists: !!matchedSkill,
        verified: matchedSkill ? !!matchedSkill.verified : false
      };
    });

    const totalConfidence = skillResults.reduce((total, skill) => total + skill.confidence, 0);
    const readiness = requiredSkills.length > 0 ? Math.round(totalConfidence / requiredSkills.length) : 0;

    res.json({
      role: roleRows[0],
      readiness,
      skillResults,
      gapSkills: skillResults.filter((skill) => skill.confidence < 70)
    });
  } catch (error) {
    console.error('Role readiness error:', error);
    res.status(500).json({ message: 'Unable to calculate role readiness.' });
  }
});

app.use('/css', express.static(path.join(projectRoot, 'css')));
app.use('/js', express.static(path.join(projectRoot, 'js')));
app.use('/pages', express.static(path.join(projectRoot, 'pages')));

app.get('/', (req, res) => {
  res.sendFile(path.join(projectRoot, 'index.html'));
});

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ message: 'Request body must be valid JSON.' });
  }
  next(error);
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

app.listen(PORT, () => {
  console.log(`SkillPass API listening on http://localhost:${PORT}`);
});
