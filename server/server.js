// server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.connect((err) => {
  if (err) throw err;
  console.log('✅ Connected to MySQL');
});



// Register Route
app.post('/register', upload.single('documents'), async (req, res) => {
  try {
    const {
      name, email, password, mobile, alternateMobile, age, gender,
      guardianName, guardianRelation, guardianContact,
      diseaseName, diseaseDetails
    } = req.body;

    const filePath = req.file ? `/uploads/${req.file.filename}` : null;
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert into users
    const userQuery = `INSERT INTO users (name, email, password, mobile, alternate_mobile, age, gender)
                       VALUES (?, ?, ?, ?, ?, ?, ?)`;

    db.query(userQuery, [name, email, hashedPassword, mobile, alternateMobile, age, gender], (err, userResult) => {
      if (err) return res.status(500).json({ error: err.message });

      const userId = userResult.insertId;

      // Insert into guardians
      const guardianQuery = `INSERT INTO guardians (user_id, guardian_name, relation, contact_number)
                             VALUES (?, ?, ?, ?)`;

      db.query(guardianQuery, [userId, guardianName, guardianRelation, guardianContact], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // Insert into disease records
        const diseaseQuery = `INSERT INTO disease_records (user_id, disease_name, disease_details)
                              VALUES (?, ?, ?)`;

        db.query(diseaseQuery, [userId, diseaseName, diseaseDetails], (err) => {
          if (err) return res.status(500).json({ error: err.message });

          // Document upload
          if (filePath) {
            const docQuery = `INSERT INTO documents (user_id, file_path) VALUES (?, ?)`;
            db.query(docQuery, [userId, filePath], (err) => {
              if (err) return res.status(500).json({ error: err.message });
              return res.status(200).json({ message: 'Registration successful with document!' });
            });
          } else {
            return res.status(200).json({ message: 'Registration successful without document.' });
          }
        });
      });
    });
  } catch (err) {
    return res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// Login route
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  const adminQuery = 'SELECT * FROM admin WHERE email = ?';
  db.query(adminQuery, [email], async (err, adminResult) => {
    if (err) return res.status(500).json({ error: err.message });

    if (adminResult.length > 0) {
      const admin = adminResult[0];
      const isAdminPassValid = await bcrypt.compare(password, admin.password);
      if (isAdminPassValid) {
        return res.status(200).json({ success: true, role: 'admin', message: 'Admin login successful' });
      } else {
        return res.status(401).json({ success: false, error: 'Invalid admin password' });
      }
    }

    // If not admin, check users
    const userQuery = 'SELECT * FROM users WHERE email = ? LIMIT 1';
    db.query(userQuery, [email], async (err, userResult) => {
      if (err) return res.status(500).json({ error: err.message });

      if (userResult.length === 0) {
        return res.status(401).json({ success: false, error: 'User not found' });
      }

      const user = userResult[0];
      const isUserPasswordCorrect = await bcrypt.compare(password, user.password);
      if (!isUserPasswordCorrect) {
        return res.status(401).json({ success: false, error: 'Incorrect password' });
      }

      return res.status(200).json({ success: true, role: 'user', message: 'User login successful' });


    });
  });
});

// Get admin profile
app.get('/admin/profile', (req, res) => {
  const query = 'SELECT name, email FROM admin WHERE email = ? LIMIT 1';
  db.query(query, ['admin@vaidcare.com'], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.length === 0) return res.status(404).json({ error: 'Admin not found' });
    res.json(result[0]);
  });
});

// Update admin profile
app.post('/admin/profile/update', async (req, res) => {
  const { name, password } = req.body;
  const email = 'admin@vaidcare.com';

  const updates = [];
  const params = [];

  if (name) {
    updates.push('name = ?');
    params.push(name);
  }

  if (password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    updates.push('password = ?');
    params.push(hashedPassword);
  }

  if (updates.length === 0) return res.status(400).json({ error: 'No data to update' });

  const sql = `UPDATE admin SET ${updates.join(', ')} WHERE email = ?`;
  params.push(email);

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Profile updated' });
  });
});



app.get('/admin/patients', (req, res) => {
  const query = `
    SELECT u.id, u.name, u.email, u.mobile, u.age, u.gender,
           d.disease_name AS diseaseName, d.disease_details AS diseaseDetails
    FROM users u
    LEFT JOIN disease_records d ON u.id = d.user_id
  `;

  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.delete('/admin/patients/:id', (req, res) => {
  const userId = req.params.id;

  const deleteQuery = `
    DELETE FROM users WHERE id = ?
  `;

  db.query(deleteQuery, [userId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Patient deleted successfully' });
  });
});

app.post('/admin/hospitals', (req, res) => {
  const { name, email, tel, address, specialty } = req.body;

  const query = `
    INSERT INTO hospitals (name, email,   tel_number, address,  speciality)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(query, [name, email, tel, address, specialty], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Hospital added successfully' });
  });
});

app.get('/admin/hospitals', (req, res) => {
  const query = `SELECT * FROM hospitals`;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.delete('/admin/hospitals/:id', (req, res) => {
  const { id } = req.params;
  const query = `DELETE FROM hospitals WHERE id = ?`;
  db.query(query, [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Hospital deleted successfully' });
  });
});

// PUT update hospital
app.put('/admin/hospitals/:id', (req, res) => {
  const id = req.params.id;
  const { name, specialty, address, tel, email } = req.body;
  const query = `UPDATE hospitals SET name=?, speciality=?, address=?, tel_number=?, email=? WHERE id=?`;

  db.query(query, [name, specialty, address, tel, email, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ message: 'Hospital updated successfully' });
  });
});


//message  post section
// Send a message
app.post('/chat/send', (req, res) => {
  const { sender_email, receiver_email, message } = req.body;
  db.query(
    'INSERT INTO messages (sender_email, receiver_email, message) VALUES (?, ?, ?)',
    [sender_email, receiver_email, message],
    (err) => {
      if (err) {
        console.error("Error sending message:", err);
        return res.status(500).json({ error: "Failed to send message" });
      }
      res.json({ success: true });
    }
  );
});

// Get messages between user and admin
app.get('/chat/:userEmail', (req, res) => {
  const userEmail = req.params.userEmail;
  const adminEmail = 'admin@vaidcare.com'; // change to your admin email

  db.query(
    `SELECT * FROM messages
     WHERE (sender_email = ? AND receiver_email = ?)
        OR (sender_email = ? AND receiver_email = ?)
     ORDER BY created_at ASC`,
    [userEmail, adminEmail, adminEmail, userEmail],
    (err, results) => {
      if (err) {
        console.error("Error fetching messages:", err);
        return res.status(500).json({ error: "Failed to fetch messages" });
      }
      res.json(results);
    }
  );
});

// Example route to get all users who have chatted with admin
app.get('/admin/chat-users', (req, res) => {
  const adminEmail = 'admin@vaidcare.com';

  db.query(
    `
    SELECT u.id, u.name, u.email,
           (SELECT message FROM messages 
            WHERE (sender_email = u.email AND receiver_email = ?) 
               OR (sender_email = ? AND receiver_email = u.email)
            ORDER BY created_at DESC LIMIT 1) AS lastMessage
    FROM users u
    WHERE u.email != ?
    `,
    [adminEmail, adminEmail, adminEmail],
    (err, results) => {
      if (err) {
        console.error("Error fetching chat users:", err);
        return res.status(500).json({ error: "Failed to fetch chat users" });
      }
      res.json(results);
    }
  );
});



//user routes start here
// Get user profile by email
app.get('/api/user/:email', (req, res) => {
  const email = req.params.email;
  const query = 'SELECT id, name, email FROM users WHERE email = ? LIMIT 1';

  db.query(query, [email], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(404).json({ error: 'User not found' });

    res.json(results[0]);
  });
});

// Get suggested hospitals for a user
app.get('/user/suggested-hospitals/:email', (req, res) => {
  const userEmail = req.params.email;

  const query = `
  SELECT h.*
  FROM users u
  JOIN disease_records d ON u.id = d.user_id
  JOIN hospitals h ON LOWER(h.speciality) LIKE CONCAT('%', LOWER(d.disease_name), '%')
  WHERE u.email = ?
`;


  db.query(query, [userEmail], (err, results) => {
    if (err) {
      console.error('Error fetching hospitals:', err);
      return res.status(500).json({ error: 'Failed to fetch hospitals' });
    }
    res.json(results);
  });
});


// Get disease records for a user
app.get('/user/records/:email', (req, res) => {
  const userEmail = req.params.email;

  const query = `
    SELECT d.*, h.name AS hospital_name, h.speciality
    FROM users u
    JOIN disease_records d ON u.id = d.user_id
    LEFT JOIN hospitals h ON LOWER(h.speciality) LIKE CONCAT('%', LOWER(d.disease_name), '%')
    WHERE u.email = ?
  `;

  db.query(query, [userEmail], (err, results) => {
    if (err) {
      console.error("Error fetching records:", err);
      return res.status(500).json({ error: 'Failed to fetch records' });
    }
    res.json(results);
  });
});


// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
