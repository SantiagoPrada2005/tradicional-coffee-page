import { onRequestDelete as __api_admin_links_ts_onRequestDelete } from "/Users/santiago/proyectos/tradicional-coffee-page/app/functions/api/admin/links.ts"
import { onRequestGet as __api_admin_links_ts_onRequestGet } from "/Users/santiago/proyectos/tradicional-coffee-page/app/functions/api/admin/links.ts"
import { onRequestPost as __api_admin_links_ts_onRequestPost } from "/Users/santiago/proyectos/tradicional-coffee-page/app/functions/api/admin/links.ts"
import { onRequestPut as __api_admin_links_ts_onRequestPut } from "/Users/santiago/proyectos/tradicional-coffee-page/app/functions/api/admin/links.ts"
import { onRequestGet as __api_admin_me_ts_onRequestGet } from "/Users/santiago/proyectos/tradicional-coffee-page/app/functions/api/admin/me.ts"
import { onRequestGet as __api_admin_metrics_ts_onRequestGet } from "/Users/santiago/proyectos/tradicional-coffee-page/app/functions/api/admin/metrics.ts"
import { onRequestPost as __api_metrics_track_ts_onRequestPost } from "/Users/santiago/proyectos/tradicional-coffee-page/app/functions/api/metrics/track.ts"
import { onRequestPost as __api_capi_ts_onRequestPost } from "/Users/santiago/proyectos/tradicional-coffee-page/app/functions/api/capi.ts"
import { onRequestGet as __l__slug__ts_onRequestGet } from "/Users/santiago/proyectos/tradicional-coffee-page/app/functions/l/[slug].ts"

export const routes = [
    {
      routePath: "/api/admin/links",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_links_ts_onRequestDelete],
    },
  {
      routePath: "/api/admin/links",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_links_ts_onRequestGet],
    },
  {
      routePath: "/api/admin/links",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_links_ts_onRequestPost],
    },
  {
      routePath: "/api/admin/links",
      mountPath: "/api/admin",
      method: "PUT",
      middlewares: [],
      modules: [__api_admin_links_ts_onRequestPut],
    },
  {
      routePath: "/api/admin/me",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_me_ts_onRequestGet],
    },
  {
      routePath: "/api/admin/metrics",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_metrics_ts_onRequestGet],
    },
  {
      routePath: "/api/metrics/track",
      mountPath: "/api/metrics",
      method: "POST",
      middlewares: [],
      modules: [__api_metrics_track_ts_onRequestPost],
    },
  {
      routePath: "/api/capi",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_capi_ts_onRequestPost],
    },
  {
      routePath: "/l/:slug",
      mountPath: "/l",
      method: "GET",
      middlewares: [],
      modules: [__l__slug__ts_onRequestGet],
    },
  ]