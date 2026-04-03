const db = require("./db");

const initializeDatabase = () => {
  // Create users table first (for passengers/customers)
  const usersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL UNIQUE,
      email VARCHAR(100),
      password VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_phone (phone),
      INDEX idx_email (email)
    )
  `;

  db.query(usersTable, (err) => {
    if (err) {
      console.error("Error creating users table:", err);
    } else {
      console.log("Users table ready ✅");
    }
  });

  // Create bookings table if it doesn't exist
  const bookingsTable = `
    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      phone VARCHAR(20) NOT NULL,
      username VARCHAR(100),
      is_international BOOLEAN DEFAULT FALSE,
      is_domestic BOOLEAN DEFAULT TRUE,
      airline_name VARCHAR(100),
      flight_number VARCHAR(50),
      terminal VARCHAR(50),
      departure_airport VARCHAR(50),
      arrival_airport VARCHAR(50),
      departure_date DATE,
      departure_time TIME,
      arrival_date DATE,
      arrival_time TIME,
      bag_count INT,
      bag_weight FLOAT,
      is_fragile BOOLEAN DEFAULT FALSE,
      is_checkin BOOLEAN DEFAULT FALSE,
      pincode INT,
      pickup_address TEXT,
      pickup_latitude DECIMAL(10, 8),
      pickup_longitude DECIMAL(11, 8),
      pickup_time TIME,
      drop_address TEXT,
      drop_latitude DECIMAL(10, 8),
      drop_longitude DECIMAL(11, 8),
      photos JSON,
      additional_info TEXT,
      status VARCHAR(20) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (phone) REFERENCES users(phone),
      INDEX idx_phone (phone),
      INDEX idx_status (status),
      INDEX idx_created_at (created_at)
    )
  `;

  db.query(bookingsTable, (err) => {
    if (err) {
      console.error("Error creating bookings table:", err);
    } else {
      console.log("Bookings table ready ✅");
    }
  });

  // Create support_agents table for assignment workflow
  const supportAgentsTable = `
    CREATE TABLE IF NOT EXISTS support_agents (
      agent_id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      phone VARCHAR(20) UNIQUE,
      status ENUM('available', 'busy') NOT NULL DEFAULT 'available',
      current_user_id INT NULL,
      latitude DECIMAL(10, 8) NULL,
      longitude DECIMAL(11, 8) NULL,
      h3_index VARCHAR(20) NULL,
      location_updated_at TIMESTAMP NULL,
      max_weight_kg DECIMAL(6,2) NOT NULL DEFAULT 25.00,
      supports_fragile TINYINT(1) NOT NULL DEFAULT 1,
      supports_checkin TINYINT(1) NOT NULL DEFAULT 1,
      last_assigned_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_status (status),
      INDEX idx_current_user (current_user_id),
      INDEX idx_h3_index (h3_index)
    )
  `;

  db.query(supportAgentsTable, (err) => {
    if (err) {
      console.error("Error creating support_agents table:", err);
    } else {
      console.log("Support agents table ready ✅");
    }
  });

  // Add geo columns for existing support_agents tables (safe on repeated startup)
  db.query("ALTER TABLE support_agents ADD COLUMN latitude DECIMAL(10, 8) NULL", (err) => {
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      console.error("Error adding support_agents.latitude:", err);
    }
  });
  db.query("ALTER TABLE support_agents ADD COLUMN longitude DECIMAL(11, 8) NULL", (err) => {
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      console.error("Error adding support_agents.longitude:", err);
    }
  });
  db.query("ALTER TABLE support_agents ADD COLUMN h3_index VARCHAR(20) NULL", (err) => {
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      console.error("Error adding support_agents.h3_index:", err);
    }
  });
  db.query("ALTER TABLE support_agents ADD COLUMN location_updated_at TIMESTAMP NULL", (err) => {
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      console.error("Error adding support_agents.location_updated_at:", err);
    }
  });
  db.query("ALTER TABLE support_agents ADD COLUMN max_weight_kg DECIMAL(6,2) NOT NULL DEFAULT 25.00", (err) => {
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      console.error("Error adding support_agents.max_weight_kg:", err);
    }
  });
  db.query("ALTER TABLE support_agents ADD COLUMN supports_fragile TINYINT(1) NOT NULL DEFAULT 1", (err) => {
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      console.error("Error adding support_agents.supports_fragile:", err);
    }
  });
  db.query("ALTER TABLE support_agents ADD COLUMN supports_checkin TINYINT(1) NOT NULL DEFAULT 1", (err) => {
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      console.error("Error adding support_agents.supports_checkin:", err);
    }
  });
  db.query("ALTER TABLE support_agents ADD INDEX idx_h3_index (h3_index)", (err) => {
    if (err && err.code !== "ER_DUP_KEYNAME") {
      console.error("Error adding support_agents.idx_h3_index:", err);
    }
  });

  // Create agent_sessions table to lock user-agent relationship until completion
  const agentSessionsTable = `
    CREATE TABLE IF NOT EXISTS agent_sessions (
      session_id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      agent_id INT NOT NULL,
      status ENUM('active', 'completed') NOT NULL DEFAULT 'active',
      start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      end_time TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_user_status (user_id, status),
      INDEX idx_agent_status (agent_id, status)
    )
  `;

  db.query(agentSessionsTable, (err) => {
    if (err) {
      console.error("Error creating agent_sessions table:", err);
    } else {
      console.log("Agent sessions table ready ✅");
    }
  });

  // Create waiting queue when no agents are currently available
  const agentQueueTable = `
    CREATE TABLE IF NOT EXISTS agent_queue (
      queue_id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      preferred_agent_id INT NULL,
      status ENUM('waiting', 'assigned', 'cancelled') NOT NULL DEFAULT 'waiting',
      requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_waiting_user (user_id, status),
      INDEX idx_queue_status (status, requested_at),
      INDEX idx_preferred_agent (preferred_agent_id)
    )
  `;

  db.query(agentQueueTable, (err) => {
    if (err) {
      console.error("Error creating agent_queue table:", err);
    } else {
      console.log("Agent queue table ready ✅");
    }
  });

  db.query("ALTER TABLE agent_queue ADD COLUMN preferred_agent_id INT NULL", (err) => {
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      console.error("Error adding agent_queue.preferred_agent_id:", err);
    }
  });
  db.query("ALTER TABLE agent_queue ADD INDEX idx_preferred_agent (preferred_agent_id)", (err) => {
    if (err && err.code !== "ER_DUP_KEYNAME") {
      console.error("Error adding agent_queue.idx_preferred_agent:", err);
    }
  });
};

module.exports = initializeDatabase;
