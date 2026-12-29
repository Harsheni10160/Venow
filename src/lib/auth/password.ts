import "server-only";
import bcrypt from "bcryptjs";

const BCRYPT_COST = 12;

// Used when an email does not exist so credential verification takes comparable time.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  "venow-timing-equalizer-placeholder-value",
  10
);

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function equalizePasswordTiming(password: string): Promise<void> {
  await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
}

