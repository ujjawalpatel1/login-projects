const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Ujjawal@098",
  database: "login_db"
});

db.connect((err) => {
  if (err) {
    console.log(err);
  } else {
    console.log("MySQL Connected");
  }
});


// REGISTER API
app.post("/register", async (req, res) => {

  const { email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const sql =
    "INSERT INTO users(email,password) VALUES (?,?)";

  db.query(
    sql,
    [email, hashedPassword],
    (err, result) => {

      if (err) {
        return res.status(500).json({
          message: "Registration Failed"
        });
      }

      res.json({
        message: "User Registered Successfully"
      });
    }
  );
});


// LOGIN API
app.post("/login", (req, res) => {

  const { email, password } = req.body;

  const sql =
    "SELECT * FROM users WHERE email=?";

  db.query(sql, [email], async (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(401).json({
        message: "User not found"
      });
    }

    const user = result[0];

    const valid =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!valid) {
      return res.status(401).json({
        message: "Wrong password"
      });
    }

    res.json({
      message: "Login Successful"
    });

  });

});

app.listen(5000, () => {
  console.log("Server Started on Port 5000");
});