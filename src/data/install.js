// Official install commands (https://code.claude.com/docs/en/quickstart).
export const INSTALLERS = [
  { id: 'unix', label: 'macOS, Linux, WSL', code: 'curl -fsSL https://claude.ai/install.sh | bash' },
  { id: 'windows', label: 'Windows PowerShell', code: 'irm https://claude.ai/install.ps1 | iex' },
  { id: 'homebrew', label: 'Homebrew', code: 'brew install --cask claude-code' }
]

// Preselect the command for the visitor's system; everything else runs the Unix installer.
export const defaultInstaller = (userAgent = '') => (/Windows/.test(userAgent) ? 'windows' : 'unix')
