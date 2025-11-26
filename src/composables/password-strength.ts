import zxcvbn from 'zxcvbn';
import { confirm } from '@lfh/ui/components/data/alert';

export interface PasswordStrengthResult {
  score: number; // 0-4 scale (0 = very weak, 4 = very strong)
  feedback: {
    warning: string;
    suggestions: string[];
  };
  crackTime: string;
}

export function usePasswordStrength() {

  /**
   * Check the strength of a password using zxcvbn
   * @param password - The password to check
   * @returns Password strength analysis result
   */
  const checkPasswordStrength = (password: string): PasswordStrengthResult => {
    // Include common healthcare and application-specific terms as weak patterns
    const userInputs = [
      'dentalemon',
      'clinic',
      'patient',
      'doctor',
      'medical',
      'health',
      'hospital',
      'nurse',
      'pharmacy',
      'medicine',
      'healthcare'
    ];

    const result = zxcvbn(password, userInputs);

    return {
      score: result.score,
      feedback: {
        warning: result.feedback.warning || '',
        suggestions: result.feedback.suggestions || []
      },
      crackTime: result.crack_times_display.offline_slow_hashing_1e4_per_second
    };
  };

  /**
   * Determine if a password is considered weak
   * @param password - The password to check
   * @returns true if password is weak (score <= 1)
   */
  const isPasswordWeak = (password: string): boolean => {
    const { score } = checkPasswordStrength(password);
    // Score of 0 or 1 is considered weak
    // 0 = too guessable, 1 = very guessable
    return score <= 1;
  };

  /**
   * Show a confirmation dialog prompting the user to update their weak password
   * @returns Promise resolving to true if user wants to update, false if they want to skip
   */
  const promptWeakPasswordUpdate = async (): Promise<boolean> => {
    return await confirm({
      title: 'Protect Your Health Information',
      message: 'Your password doesn\'t meet our security standards for protecting medical information. A stronger password keeps your health records safe from unauthorized access.',
      okLabel: 'Update Password',
      cancelLabel: 'I\'ll do this later'
    });
  };

  /**
   * Get a human-readable strength label for a password score
   * @param score - The password score (0-4)
   * @returns A descriptive label for the score
   */
  const getStrengthLabel = (score: number): string => {
    const labels = [
      'Very Weak',
      'Weak',
      'Fair',
      'Good',
      'Strong'
    ];
    return labels[score] || 'Unknown';
  };

  /**
   * Get a color class for a password score (for UI feedback)
   * @param score - The password score (0-4)
   * @returns A Tailwind color class
   */
  const getStrengthColorClass = (score: number): string => {
    const colors = [
      'text-red-600',    // Very Weak
      'text-orange-500', // Weak
      'text-yellow-500', // Fair
      'text-blue-500',   // Good
      'text-green-600'   // Strong
    ];
    return colors[score] || 'text-gray-500';
  };

  return {
    checkPasswordStrength,
    isPasswordWeak,
    promptWeakPasswordUpdate,
    getStrengthLabel,
    getStrengthColorClass
  };
}