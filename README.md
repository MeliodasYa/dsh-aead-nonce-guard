# dsh-aead-nonce-guard

Zero-token AES-GCM & ChaCha20-Poly1305 AEAD auditor: flags static/reused IVs (catastrophic GHASH key recovery), decrypt missing setAuthTag(), truncated <16B auth tags, encrypt omitting getAuthTag(), and missing AAD context binding, with a misuse-resistant AEAD seal/open helper.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `aead_nonce_guard_scan`: Scan JS/TS and Python AEAD code for static/reused nonces, missing setAuthTag(), truncated <16B auth tags, missing getAuthTag(), and missing setAAD() binding.
- `aead_nonce_guard_generate_cipher`: Generate zero-dep CSPRNG-nonce AAD-bound sealAead/openAead helper from 'algorithm=aes-256-gcm nonceBytes=12 tagBytes=16'.

## Develop

```bash
npm run check
```

## License

MIT
