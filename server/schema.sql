CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  phone VARCHAR(50) DEFAULT NULL,
  location VARCHAR(150) DEFAULT NULL,
  college VARCHAR(150) DEFAULT NULL,
  degree VARCHAR(150) DEFAULT NULL,
  year VARCHAR(50) DEFAULT NULL,
  target_role VARCHAR(120) DEFAULT NULL,
  bio TEXT DEFAULT NULL,
  github VARCHAR(255) DEFAULT NULL,
  linkedin VARCHAR(255) DEFAULT NULL,
  profile_completion INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(80) NOT NULL,
  level VARCHAR(80) DEFAULT NULL,
  confidence INT DEFAULT 0,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_skills_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS evidence (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  skill_id INT DEFAULT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT DEFAULT NULL,
  type VARCHAR(80) DEFAULT 'project',
  skill VARCHAR(120) NOT NULL,
  link VARCHAR(255) DEFAULT NULL,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_evidence_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_evidence_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description TEXT DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS role_skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT NOT NULL,
  skill_name VARCHAR(120) NOT NULL,
  required_level VARCHAR(80) DEFAULT NULL,
  CONSTRAINT fk_role_skills_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  role_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_role (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  technology VARCHAR(200) DEFAULT NULL,
  features TEXT DEFAULT NULL,
  description TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recommendations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  skill_name VARCHAR(120) NOT NULL,
  project_id INT DEFAULT NULL,
  recommendation_text TEXT NOT NULL,
  CONSTRAINT fk_recommendations_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

INSERT INTO roles (name, description)
SELECT * FROM (
  SELECT 'Java Developer', 'Java application and backend role' UNION ALL
  SELECT 'Web Developer', 'Frontend and backend web role' UNION ALL
  SELECT 'Data Analyst', 'Analysis and reporting role' UNION ALL
  SELECT 'Frontend Developer', 'User interface and web experience role'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'Java Developer');

INSERT INTO role_skills (role_id, skill_name, required_level)
SELECT role_id, skill_name, required_level FROM (
  SELECT r.id AS role_id, 'Java' AS skill_name, 'Advanced' AS required_level
  FROM roles r WHERE r.name = 'Java Developer' UNION ALL
  SELECT r.id, 'SQL', 'Advanced' FROM roles r WHERE r.name = 'Java Developer' UNION ALL
  SELECT r.id, 'Git & GitHub', 'Intermediate' FROM roles r WHERE r.name = 'Java Developer' UNION ALL
  SELECT r.id, 'Spring Boot', 'Intermediate' FROM roles r WHERE r.name = 'Java Developer' UNION ALL
  SELECT r.id, 'REST API', 'Intermediate' FROM roles r WHERE r.name = 'Java Developer' UNION ALL
  SELECT r.id, 'HTML & CSS', 'Advanced' FROM roles r WHERE r.name = 'Web Developer' UNION ALL
  SELECT r.id, 'JavaScript', 'Advanced' FROM roles r WHERE r.name = 'Web Developer' UNION ALL
  SELECT r.id, 'SQL', 'Intermediate' FROM roles r WHERE r.name = 'Web Developer' UNION ALL
  SELECT r.id, 'Git & GitHub', 'Intermediate' FROM roles r WHERE r.name = 'Web Developer' UNION ALL
  SELECT r.id, 'REST API', 'Intermediate' FROM roles r WHERE r.name = 'Web Developer' UNION ALL
  SELECT r.id, 'Python', 'Intermediate' FROM roles r WHERE r.name = 'Data Analyst' UNION ALL
  SELECT r.id, 'SQL', 'Advanced' FROM roles r WHERE r.name = 'Data Analyst' UNION ALL
  SELECT r.id, 'Excel', 'Intermediate' FROM roles r WHERE r.name = 'Data Analyst' UNION ALL
  SELECT r.id, 'Power BI', 'Intermediate' FROM roles r WHERE r.name = 'Data Analyst' UNION ALL
  SELECT r.id, 'HTML & CSS', 'Advanced' FROM roles r WHERE r.name = 'Frontend Developer' UNION ALL
  SELECT r.id, 'JavaScript', 'Advanced' FROM roles r WHERE r.name = 'Frontend Developer' UNION ALL
  SELECT r.id, 'Git & GitHub', 'Intermediate' FROM roles r WHERE r.name = 'Frontend Developer' UNION ALL
  SELECT r.id, 'React', 'Intermediate' FROM roles r WHERE r.name = 'Frontend Developer'
) AS seed
WHERE NOT EXISTS (
  SELECT 1 FROM role_skills rs WHERE rs.role_id = seed.role_id AND rs.skill_name = seed.skill_name
);

INSERT INTO projects (title, technology, features, description)
SELECT 'Student Management System', 'Java + MySQL', 'OOP, CRUD, Exception handling', 'Java project for managing student records.'
WHERE NOT EXISTS (SELECT 1 FROM projects WHERE title = 'Student Management System')
UNION ALL
SELECT 'Employee Database Analytics', 'SQL + MySQL', 'Joins, Subqueries, Aggregate functions', 'Database analytics project for employee metrics.'
WHERE NOT EXISTS (SELECT 1 FROM projects WHERE title = 'Employee Database Analytics')
UNION ALL
SELECT 'Portfolio Version Control Project', 'Git + GitHub', 'Repositories, Branches, Commits, Pull Requests', 'Demonstrates version control and collaboration workflows.'
WHERE NOT EXISTS (SELECT 1 FROM projects WHERE title = 'Portfolio Version Control Project')
UNION ALL
SELECT 'Student Management REST API', 'Java + Spring Boot + MySQL', 'CRUD endpoints, Request handling, Database integration', 'REST API for student data management.'
WHERE NOT EXISTS (SELECT 1 FROM projects WHERE title = 'Student Management REST API');

INSERT INTO recommendations (skill_name, project_id, recommendation_text)
SELECT 'Java', p.id, 'Practice Java OOP, collections and exception handling.'
FROM projects p
WHERE p.title = 'Student Management System'
  AND NOT EXISTS (
    SELECT 1 FROM recommendations r WHERE r.skill_name = 'Java' AND r.project_id = p.id
  )
UNION ALL
SELECT 'SQL', p.id, 'Practice joins, subqueries and database queries.'
FROM projects p
WHERE p.title = 'Employee Database Analytics'
  AND NOT EXISTS (
    SELECT 1 FROM recommendations r WHERE r.skill_name = 'SQL' AND r.project_id = p.id
  )
UNION ALL
SELECT 'Git & GitHub', p.id, 'Create a GitHub project and practice Git commands.'
FROM projects p
WHERE p.title = 'Portfolio Version Control Project'
  AND NOT EXISTS (
    SELECT 1 FROM recommendations r WHERE r.skill_name = 'Git & GitHub' AND r.project_id = p.id
  )
UNION ALL
SELECT 'Spring Boot', p.id, 'Learn Spring Boot and build a simple CRUD application.'
FROM projects p
WHERE p.title = 'Student Management REST API'
  AND NOT EXISTS (
    SELECT 1 FROM recommendations r WHERE r.skill_name = 'Spring Boot' AND r.project_id = p.id
  )
UNION ALL
SELECT 'REST API', p.id, 'Build a REST API project with CRUD operations.'
FROM projects p
WHERE p.title = 'Student Management REST API'
  AND NOT EXISTS (
    SELECT 1 FROM recommendations r WHERE r.skill_name = 'REST API' AND r.project_id = p.id
  );
