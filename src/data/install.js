// Official install commands (https://code.claude.com/docs/en/quickstart).
export const INSTALLERS = [
  { id: 'unix', label: 'macOS, Linux, WSL', code: 'curl -fsSL https://claude.ai/install.sh | bash' },
  { id: 'windows', label: 'Windows PowerShell', code: 'irm https://claude.ai/install.ps1 | iex' },
  { id: 'homebrew', label: 'Homebrew', code: 'brew install --cask claude-code' }
]
