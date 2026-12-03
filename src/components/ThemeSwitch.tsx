import type { ThemePreference } from '../theme/theme.ts';

const OPTIONS: readonly { readonly preference: ThemePreference; readonly label: string }[] = [
  { preference: 'light', label: 'Light' },
  { preference: 'dark', label: 'Dark' },
  { preference: 'system', label: 'System' },
];

interface ThemeSwitchProps {
  readonly preference: ThemePreference;
  readonly onChange: (preference: ThemePreference) => void;
}

function ThemeSwitch({ preference, onChange }: ThemeSwitchProps) {
  return (
    <fieldset className="segmented">
      <legend className="visually-hidden">Theme</legend>
      {OPTIONS.map((option) => (
        <button
          key={option.preference}
          type="button"
          aria-pressed={option.preference === preference}
          onClick={() => onChange(option.preference)}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}

export default ThemeSwitch;
