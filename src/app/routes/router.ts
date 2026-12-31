import { createBrowserRouter } from 'react-router';
import { AppLayout } from '@/app/layouts/app-layout';
import { AuthLayout } from '@/app/layouts/auth-layout';
import { NotFoundPage } from '@/app/routes/not-found.page';
import { ForgotPasswordPage } from '@/features/auth/forgot-password.page';
import { LoginPage } from '@/features/auth/login.page';
import { RegisterPage } from '@/features/auth/register.page';
import { ResetPasswordPage } from '@/features/auth/reset-password.page';
import { DreamBoxPage } from '@/features/dream-box/dream-box.page';
import { HomePage } from '@/features/home/home.page';
import { SettingsPage } from '@/features/settings/settings.page';

export const router = createBrowserRouter([
  {
    Component: AuthLayout,
    children: [
      {
        path: '/login',
        Component: LoginPage,
      },
      {
        path: '/register',
        Component: RegisterPage,
      },
      {
        path: '/forgot-password',
        Component: ForgotPasswordPage,
      },
      {
        path: '/reset-password',
        Component: ResetPasswordPage,
      },
    ],
  },
  {
    path: '/',
    Component: AppLayout,
    children: [
      {
        index: true,
        Component: HomePage,
      },
      {
        path: 'dream-box',
        Component: DreamBoxPage,
      },
      {
        path: 'settings',
        Component: SettingsPage,
      },
    ],
  },
  {
    path: '*',
    Component: NotFoundPage,
  },
]);
