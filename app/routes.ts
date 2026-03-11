import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("pengajuan", "routes/pengajuan.tsx"),
  route("pengajuan/baru", "routes/pengajuan.baru.tsx"),
  route("pengajuan/:id", "routes/pengajuan.$id.tsx"),
  route("aset", "routes/aset.tsx"),
] satisfies RouteConfig;
