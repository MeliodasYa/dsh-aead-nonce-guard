import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".py", ".html", ".css", ".scss", ".conf", ".prisma", ".avsc", ".json", ".yml", ".yaml"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || norm.endsWith("package-lock.json") || norm.endsWith("last-scan.json")) return false;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  if (ext !== ".py" && ext !== ".conf" && ext !== ".yml" && ext !== ".yaml") {
    src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  }
  return src.split(/\r?\n/).map((line) => {
    if (ext === ".py" || ext === ".conf" || ext === ".yml" || ext === ".yaml") return line.replace(/(^|\s)#.*$/, "$1");
    return line.replace(/(^|[^:"'\\])\/\/.*$/, "$1");
  });
}

export function scanText(rawText, fileLabel = "src/vault.ts") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const full = lines.join("\n");
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/createCipheriv\s*\([^)]*(?:-gcm|poly1305)[^)]*,\s*(?:Buffer\.alloc\(|Buffer\.from\(\s*["']|["'][^"']+["'])/i.test(code)) {
      push("AEAD_STATIC_OR_REUSED_NONCE", "CRITICAL", i, 0,
        "Static or zero-filled AEAD nonce catastrophically breaks AES-GCM and reveals the GHASH key on reuse.",
        "Generate a fresh 12-byte nonce via crypto.randomBytes(12) for every message.");
    }
    if (/createDecipheriv\s*\([^)]*(?:-gcm|poly1305)/i.test(code) && !/setAuthTag\s*\(/.test(lines.slice(i, i + 4).join(" "))) {
      push("AEAD_DECRYPT_MISSING_SET_AUTH_TAG", "CRITICAL", i, 0,
        "AEAD decryption without setAuthTag() fails authentication verification.",
        "Call decipher.setAuthTag(tag) before decipher.final().");
    }
    const tagLen = code.match(/authTagLength\s*:\s*(\d+)/);
    if (tagLen && Number(tagLen[1]) < 16) {
      push("AEAD_TRUNCATED_AUTH_TAG_LENGTH", "HIGH", i, 0,
        "Truncating AEAD authTagLength below 16 bytes weakens forgery resistance.",
        "Always enforce full 16-byte authentication tags.");
    }
    if (/createCipheriv\s*\([^)]*(?:-gcm|poly1305)/i.test(code)) {
      if (!/getAuthTag\s*\(/.test(full)) {
        push("AEAD_ENCRYPT_MISSING_GET_AUTH_TAG", "HIGH", i, 0,
          "AEAD encryption omits cipher.getAuthTag(), losing integrity authentication.",
          "Persist and verify the full 16-byte authTag alongside the nonce and ciphertext.");
      }
      if (!/setAAD\s*\(/.test(full)) {
        push("AEAD_MISSING_AAD_CONTEXT_BINDING", "MEDIUM", i, 0,
          "AEAD encryption omits setAAD() context binding, allowing cross-tenant ciphertext transplant.",
          "Bind record/tenant/purpose metadata via setAAD().");
      }
    }
  }
  return findings;
}
