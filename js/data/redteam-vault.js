// AES-256-GCM encrypted vault for the Restricted / Red-Team GitHub account.
// Sealed locally via seal_redteam_vault.mjs — zero plaintext handle or password stored.
export const REDTEAM_GITHUB_VAULT = {
  sealed: true,
  iterations: 150000,
  saltB64: 'vabMa43IrRm9p+SZVYl5aQ==',
  ivB64: 'CSsRWiOQFuXWcYUS',
  ctB64: 'QWx6zUvIPwelO3Wy4eJzRXOGcM6irFtJo2Byp9+CtauvQ1qL1L09sVk27yk0xbwQEAV//eQM/WGUac7I/MValioi5/WvTRucaCP5PuQHlNxwAz9KMvCDmMhY9EMKsQ=='
};
