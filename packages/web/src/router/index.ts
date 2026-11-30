import { createRouter, createWebHistory } from "vue-router";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", redirect: "/sessions" },
    {
      path: "/sessions",
      component: () => import("@/views/sessions/SessionsLayout.vue"),
      children: [
        {
          path: "",
          name: "sessions",
          component: () => import("@/views/sessions/SessionListPane.vue"),
        },
        {
          path: ":id",
          name: "session-chat",
          component: () => import("@/views/sessions/SessionChatPane.vue"),
          props: true,
        },
      ],
    },
    {
      path: "/jobs",
      name: "jobs",
      component: () => import("@/views/jobs/JobsPage.vue"),
    },
    {
      path: "/notifications",
      name: "notifications",
      component: () => import("@/views/notifications/NotificationsPage.vue"),
    },
    {
      path: "/skills",
      name: "skills",
      component: () => import("@/views/skills/SkillsPage.vue"),
    },
    {
      path: "/wiki",
      name: "wiki",
      component: () => import("@/views/wiki/WikiPage.vue"),
    },
    {
      path: "/settings/:tab?",
      name: "settings",
      component: () => import("@/views/settings/SettingsPage.vue"),
      props: true,
    },
  ],
});
