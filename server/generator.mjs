function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "algorithm=aes-256-gcm nonceBytes=12 tagBytes=16" } = {}) {
  const kv = parseKv(input);
  const algorithm = kv.algorithm || "aes-256-gcm";
  const nonceBytes = Number(kv.nonceBytes || 12);
  const tagBytes = Number(kv.tagBytes || 16);
  if (!["aes-256-gcm", "chacha20-poly1305"].includes(algorithm) || nonceBytes !== 12 || tagBytes !== 16) {
    return { ok: false, error: "algorithm must be aes-256-gcm or chacha20-poly1305 with nonceBytes=12 and tagBytes=16." };
  }
  const lines = [
    "import crypto from \"node:crypto\";",
    "export const AEAD_ALG = " + JSON.stringify(algorithm) + ";",
    "",
    "export function sealAead(key32, plaintext, aad) {",
    "  if (!aad) throw new Error(\"AAD context is required\");",
    "  const nonce = crypto.randomBytes(12);",
    "  const cipher = crypto.createCipheriv(AEAD_ALG, key32, nonce, { authTagLength: 16 });",
    "  cipher.setAAD(Buffer.from(String(aad), \"utf8\"));",
    "  const ct = Buffer.concat([cipher.update(String(plaintext), \"utf8\"), cipher.final()]);",
    "  return { nonce, tag: cipher.getAuthTag(), ct };",
    "}",
    "",
    "export function openAead(key32, { nonce, tag, ct }, aad) {",
    "  if (!aad || !tag || tag.length !== 16) throw new Error(\"Valid AAD and 16B tag required\");",
    "  const d = crypto.createDecipheriv(AEAD_ALG, key32, nonce, { authTagLength: 16 });",
    "  d.setAAD(Buffer.from(String(aad), \"utf8\"));",
    "  d.setAuthTag(tag);",
    "  return Buffer.concat([d.update(ct), d.final()]).toString(\"utf8\");",
    "}",
  ];
  return { ok: true, algorithm, nonceBytes, tagBytes, code: lines.join("\n") + "\n" };
}
