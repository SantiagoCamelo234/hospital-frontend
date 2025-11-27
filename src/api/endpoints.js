export const endpoints = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
  },
  pacientes: "/pacientes",
  medicos: "/medicos",
  citas: "/citas",
  consultas: "/consultas",
  usuarios: "/usuarios",
  auditoria: "/auditoria",
  actualizarEstadoCita: (id) => `/citas/${id}/estado`,
};
