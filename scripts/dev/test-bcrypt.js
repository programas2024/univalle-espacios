const bcrypt = require("bcryptjs");
const hash = "$2a$10$K8qO.8V7JZ5qY8vK7L9M2O3P4Q5R6S7T8U9V0W1X2Y3Z4A5B6C7D8E9F0";
const plain = "Univalle2024!";
bcrypt.compare(plain, hash).then(result => {
  console.log("Compare result:", result);
}).catch(e => console.error(e));
