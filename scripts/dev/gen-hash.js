const bcrypt = require("bcryptjs");
bcrypt.hash("Univalle2024!", 10).then(hash => {
  console.log("Hash:", hash);
  return bcrypt.compare("Univalle2024!", hash);
}).then(result => {
  console.log("Verify:", result);
});
