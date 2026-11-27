// No PostCSS plugins: the site is plain CSS.
// This file also stops Next from walking up the directory tree and picking up
// some other project's PostCSS config (which is what happens in a git worktree
// nested inside the main checkout).
const config = { plugins: {} };

export default config;
