import bcrypt from "bcryptjs";

const pw = process.argv[2];
if (!pw || pw.length < 10) {
  console.error('Usage: npm run hash-password -- "<password of at least 10 characters>"');
  process.exit(1);
}
const hash = bcrypt.hashSync(pw, 12);
console.log("Add this line to .env:\n");
console.log(`ADMIN_PASSWORD_HASH="${Buffer.from(hash).toString("base64")}"`);
