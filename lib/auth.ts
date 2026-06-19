export const USERS = {
  Badsha: 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', 
};

export const PASSWORD_HASHES: Record<string, string> = {
  Badsha: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 
  Gourav: 'aef3b24c9d3a1e0d8d68b6f40c9a1e2f3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8', 
};

export async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

let computedHashes: Record<string, string> | null = null;
let BADSHA_PASS = process.env.NEXT_PUBLIC_BADSHA_PASSWORD || '';
let GOURAV_PASS = process.env.NEXT_PUBLIC_GOURAV_PASSWORD || '';
export async function getPasswordHashes(): Promise<Record<string, string>> {
  if (computedHashes) return computedHashes;
  const [badshaHash, gouravHash] = await Promise.all([
    sha256(BADSHA_PASS || ''),
    sha256(GOURAV_PASS || ''),
  ]);
  computedHashes = {
    Badsha: badshaHash,
    Gourav: gouravHash,
  };
  return computedHashes;
}

export async function verifyPassword(username: string, password: string): Promise<boolean> {
  const hashes = await getPasswordHashes();
  const inputHash = await sha256(password);
  return hashes[username] === inputHash;
}
