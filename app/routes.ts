import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  route("login", "routes/login.tsx"),
  index("routes/home.tsx"),
  route("pengajuan", "routes/pengajuan.tsx"),
  route("pengajuan/baru", "routes/pengajuan.baru.tsx"),
  route("pengajuan/:id", "routes/pengajuan.$id.tsx"),
  route("approval", "routes/approval.tsx"),
  route("disbursement", "routes/disbursement.tsx"),
  route("budget", "routes/budget.tsx"),
  route("aset", "routes/aset.tsx"),
  route("vendor", "routes/vendor.tsx"),
  route("admin", "routes/admin.tsx"),
] satisfies RouteConfig;
