
import { createBrowserRouter } from "react-router-dom";

import { MainLayout } from "../../layouts/main-layout";

import { HomePage } from "../../pages/home-page";
import { ArticlesPage } from "../../pages/articles-page";
import { ArticlePage } from "../../pages/article-page";
import { AboutPage } from "../../pages/about-page";
import { NotFoundPage } from "../../pages/not-found-page";
import { OAuthCallbackPage } from "../../pages/oauth-callback-page";
import { OAuthFailurePage } from "../../pages/oauth-failure-page";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <NotFoundPage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "postagens",
        element: <ArticlesPage />,
      },
      {
        path: "postagens/:slug",
        element: <ArticlePage />,
      },
      {
        path: "sobre",
        element: <AboutPage />,
      },
      {
        path: "oauth/callback",
        element: <OAuthCallbackPage />,
      },
      {
        path: "oauth/failure",
        element: <OAuthFailurePage />,
      },
      {
        path: "login",
        lazy: async () => {
          const { LoginPage } = await import(
            "../../pages/login-page"
          );

          return { Component: LoginPage };
        },
      },
      {
        path: "cadastro",
        lazy: async () => {
          const { RegisterPage } = await import(
            "../../pages/register-page"
          );

          return { Component: RegisterPage };
        },
      },
    ],
  },
]);
