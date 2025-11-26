import { prompt } from '@lfh/ui/components/data/alert';
import { toast } from '@lfh/ui/components/data/toast';
import { useCurrentUser } from '@lfh/sdk/auth';
import { authClient } from '#/react_app/services/auth';

export function useAuthConfirmation() {
  const currentUser = useCurrentUser();
  const { authnWithOtp } = useOtpAuth();
  
  const confirm = async (message?: string, copts?: any) => {
    message ||= 'Authenticate to confirm';
    const promptOpts: any = {
      title: 'Confirm',
      message,
      fieldConfig: {
        type: 'object',
        properties: {
          email: {
            type: 'email',
            input: {
              validate: 'required',
            },
          },
          password: {
            type: 'password',
            input: {
              validate: 'required',
            },
          },
        },
      },
    };
    const emailprefill = copts?.email || currentUser.value?.email;
    if (emailprefill) promptOpts.initialValue = { email: emailprefill };
    const resp = await prompt(promptOpts);
    if (!resp?.email || !resp?.password) return false;
    try {
      // Use authnWithOtp to handle MFA if required
      await authnWithOtp(resp.email, resp.password);
      return true;
    } catch (error: any) {
      // Don't show error for cancelled OTP
      if (error.code === 'auth/otp-cancelled') {
        return false;
      }
      console.error('Failed to authenticate for confirmation', error);
      toast.error(`Failed to authenticate for confirmation. ${error.message}`);
    }
    return false;
  };
  return {
    confirm,
  };
}

export function useOtpAuth() {
  /**
   * Authenticate with email and password, handling OTP/2FA if required
   * Uses Better Auth for authentication
   */
  const authnWithOtp = async (email: string, password: string, opts?: any): Promise<boolean> => {
    if (!email) throw new Error('Email is required');
    if (!password) throw new Error('Password is required');

    // Initial authentication attempt
    const { data, error } = await authClient.signIn.email({
      email,
      password,
      rememberMe: opts?.rememberMe ?? true,
    });

    // Check for errors
    if (error) {
      throw new Error(error.message || 'Authentication failed');
    }

    // Check if 2FA is required
    if (data?.twoFactorRedirect) {
      // Prompt for TOTP token
      const code = await prompt({
        title: 'Verify Required',
        message: 'Open your Google Authenticator app and enter the 6-digit code for DentaLemon',
        fieldConfig: {
          type: 'text',
          name: 'code',
          label: '2-Factor Authentication Code',
          input: {
            placeholder: 'Enter 6-digit code',
            validate: 'required',
          },
        },
      });

      if (!code) {
        // User cancelled OTP prompt
        const cancelError = new Error('OTP authentication cancelled') as any;
        cancelError.code = 'auth/otp-cancelled';
        throw cancelError;
      }

      // Verify TOTP code
      const { data: verifyData, error: verifyError } = await authClient.twoFactor.verifyTotp({
        code,
        trustDevice: opts?.trustDevice ?? false,
      });

      if (verifyError) {
        toast.error('Invalid OTP code. Please try again.');
        throw new Error(verifyError.message || 'OTP verification failed');
      }

      return true; // Success with 2FA
    }

    return true; // Success without 2FA
  };

  /**
   * Sign in with email and password, handling OTP/2FA if required
   */
  const signinWithOtp = async (email: string, password: string, opts?: any): Promise<void> => {
    await authnWithOtp(email, password, opts);
    // Session is automatically created by Better Auth
  };

  return {
    authnWithOtp,
    signinWithOtp,
  };
}
