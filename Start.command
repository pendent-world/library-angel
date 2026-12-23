#!/bin/zsh
cd -- "${0:A:h}"
if [[ ! -x "${commands[node]}" ]]; then
  export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
  if [[ -s "$HOME/.nvm/nvm.sh" ]]; then source "$HOME/.nvm/nvm.sh"; fi
fi
if ! node -e 'process.exit((v=>v[0]>22||v[0]==22&&v[1]>=13)(process.versions.node.split(".")) ? 0 : 1)' 2>/dev/null; then
  echo 'Install Node.js 22.13 or newer from https://nodejs.org/ and open this file again.'
  exit 1
fi
if [[ ! -s public/ui/heic.js || ! -f node_modules/sharp/package.json ]]; then
  echo 'Installing the app on this computer…'
  npm ci --omit=dev || exit 1
fi
if [[ ! -s public/angel/sample.json ]]; then
  node scripts/sample.mjs || exit 1
fi
exec node local.mjs --launch
