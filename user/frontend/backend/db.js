const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
    // Force 127.0.0.1 to avoid the 'ECONNREFUSED ::1' error
    host: process.env.DB_HOST || process.env.MYSQL_HOST || "localhost", 
    user: process.env.DB_USER || process.env.MYSQL_USER || "root",
    password: process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD || "",
    database: process.env.DB_NAME || process.env.MYSQL_DATABASE || "smartluggage",
    port: Number(process.env.DB_PORT || process.env.MYSQL_PORT || 3307)
});

db.connect((err) => {
    if(err) {
        console.log("DB Connection Error:", err.message);
    } else {
        console.log("DB Connected Successfully");
    }
});

module.exports = db;