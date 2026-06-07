import { FormikHelpers } from 'formik';
import login from '../APICalls/login';
import register from '../APICalls/register';
import { useAuth } from '../../context/useAuthContext';
import { useSnackBar } from '../../context/useSnackbarContext';
import { useCallback } from 'react';

interface returnType {
  loginHandleSubmit: (
    {
      email,
      password,
    }: {
      email: string;
      password: string;
    },
    {
      setSubmitting,
    }: FormikHelpers<{
      email: string;
      password: string;
    }>,
  ) => void;
  signupHandleSubmit: (
    {
      email,
      password,
      username,
    }: {
      email: string;
      password: string;
      username: string;
    },
    {
      setSubmitting,
    }: FormikHelpers<{
      email: string;
      password: string;
      username: string;
    }>,
  ) => void;
  logInAsDemo: (role: 'owner' | 'sitter') => void;
}

// Must match the demo credentials seeded in server/utils/seed.js
const DEMO_CREDENTIALS = {
  owner: { email: 'demo.owner@smartsitter.app', password: 'demo123456' },
  sitter: { email: 'demo.sitter@smartsitter.app', password: 'demo123456' },
};

export function useLoginAndSignup(): returnType {
  const { updateLoginContext } = useAuth();
  const { updateSnackBarMessage } = useSnackBar();

  const loginHandleSubmit = (
    { email, password }: { email: string; password: string },
    { setSubmitting }: FormikHelpers<{ email: string; password: string }>,
  ) => {
    login(email, password).then((data) => {
      if (data.error) {
        setSubmitting(false);
        updateSnackBarMessage(data.error.message);
      } else if (data.success) {
        updateLoginContext(data.success);
      } else {
        // should not get here from backend but this catch is for an unknown issue
        console.error({ data });

        setSubmitting(false);
        updateSnackBarMessage('An unexpected error occurred. Please try again');
      }
    });
  };

  const signupHandleSubmit = (
    { username, email, password }: { email: string; password: string; username: string },
    { setSubmitting }: FormikHelpers<{ email: string; password: string; username: string }>,
  ) => {
    register(username, email, password).then((data) => {
      if (data.error) {
        console.error({ error: data.error.message });
        setSubmitting(false);
        updateSnackBarMessage(data.error.message);
      } else if (data.success) {
        updateLoginContext(data.success);
      } else {
        // should not get here from backend but this catch is for an unknown issue
        console.error({ data });

        setSubmitting(false);
        updateSnackBarMessage('An unexpected error occurred. Please try again');
      }
    });
  };

  const logInAsDemo = useCallback(
    (role: 'owner' | 'sitter') => {
      const { email, password } = DEMO_CREDENTIALS[role];
      login(email, password).then((data) => {
        if (data.error) {
          updateSnackBarMessage(data.error.message);
        } else if (data.success) {
          updateLoginContext(data.success);
        } else {
          // should not get here from backend but this catch is for an unknown issue
          console.error({ data });
          updateSnackBarMessage('An unexpected error occurred. Please try again');
        }
      });
    },
    [updateSnackBarMessage, updateLoginContext],
  );

  return { loginHandleSubmit, signupHandleSubmit, logInAsDemo };
}
