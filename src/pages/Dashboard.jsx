import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  People as PeopleIcon,
  LocalHospital as HospitalIcon,
  Event as EventIcon,
  Assignment as AssignmentIcon,
} from '@mui/icons-material';
import axiosClient from '../api/axiosClient';
import { endpoints } from '../api/endpoints';
import { toast } from 'react-toastify';

export default function Dashboard() {
  const [stats, setStats] = useState({
    pacientes: 0,
    medicos: 0,
    citas: 0,
    consultas: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentCitas, setRecentCitas] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pacientesRes, medicosRes, citasRes, consultasRes] = await Promise.all([
          axiosClient.get(endpoints.pacientes).catch(() => ({ data: { data: [] } })),
          axiosClient.get(endpoints.medicos).catch(() => ({ data: { data: [] } })),
          axiosClient.get(endpoints.citas).catch(() => ({ data: { data: [] } })),
          axiosClient.get(endpoints.consultas).catch(() => ({ data: { data: [] } })),
        ]);

        setStats({
          pacientes: pacientesRes.data?.data?.length || pacientesRes.data?.length || 0,
          medicos: medicosRes.data?.data?.length || medicosRes.data?.length || 0,
          citas: citasRes.data?.data?.length || citasRes.data?.length || 0,
          consultas: consultasRes.data?.data?.length || consultasRes.data?.length || 0,
        });

        const citas = citasRes.data?.data || citasRes.data || [];
        setRecentCitas(citas.slice(0, 5));
      } catch (err) {
        toast.error('Error cargando estadísticas');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)` }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div" sx={{ color: 'white', fontWeight: 'bold' }}>
              {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : value}
            </Typography>
          </Box>
          <Icon sx={{ fontSize: 60, color: 'white', opacity: 0.8 }} />
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 'bold' }}>
        Dashboard
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pacientes"
            value={stats.pacientes}
            icon={PeopleIcon}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Médicos"
            value={stats.medicos}
            icon={HospitalIcon}
            color="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Citas"
            value={stats.citas}
            icon={EventIcon}
            color="#ed6c02"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Consultas"
            value={stats.consultas}
            icon={AssignmentIcon}
            color="#9c27b0"
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Citas Recientes
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Fecha</strong></TableCell>
                <TableCell><strong>Hora</strong></TableCell>
                <TableCell><strong>Paciente</strong></TableCell>
                <TableCell><strong>Médico</strong></TableCell>
                <TableCell><strong>Estado</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {recentCitas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No hay citas recientes
                  </TableCell>
                </TableRow>
              ) : (
                recentCitas.map((cita) => (
                  <TableRow key={cita.id || cita._id}>
                    <TableCell>{cita.fecha || 'N/A'}</TableCell>
                    <TableCell>{cita.hora || 'N/A'}</TableCell>
                    <TableCell>
                      {typeof cita.paciente_id === 'object'
                        ? `${cita.paciente_id?.nombre || ''} ${cita.paciente_id?.apellido || ''}`
                        : cita.paciente_id}
                    </TableCell>
                    <TableCell>
                      {typeof cita.medico_id === 'object'
                        ? `${cita.medico_id?.nombre || ''} ${cita.medico_id?.apellido || ''}`
                        : cita.medico_id}
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color: cita.estado === 'completada' ? 'success.main' : 'warning.main',
                          fontWeight: 'bold',
                        }}
                      >
                        {cita.estado || 'pendiente'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
