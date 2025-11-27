import React, { useEffect, useState, useContext } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  CircularProgress,
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Assignment as AssignmentIcon,
} from '@mui/icons-material';
import axiosClient from '../api/axiosClient';
import { endpoints } from '../api/endpoints';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';

export default function Consultas() {
  const { user } = useContext(AuthContext);
  const [consultas, setConsultas] = useState([]);
  const [citas, setCitas] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    cita_id: '',
    medico_id: '',
    paciente_id: '',
    diagnostico: '',
    tratamiento: '',
    observaciones: '',
    fecha_consulta: new Date().toISOString().split('T')[0],
  });

  const canCreate = user?.rol === 'medico';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [consultasRes, citasRes, pacientesRes, medicosRes] = await Promise.all([
        axiosClient.get(endpoints.consultas).catch(() => ({ data: { data: [] } })),
        axiosClient.get(endpoints.citas).catch(() => ({ data: { data: [] } })),
        axiosClient.get(endpoints.pacientes).catch(() => ({ data: { data: [] } })),
        axiosClient.get(endpoints.medicos).catch(() => ({ data: { data: [] } })),
      ]);

      setConsultas(consultasRes.data?.data || consultasRes.data || []);
      setCitas(citasRes.data?.data || citasRes.data || []);
      setPacientes(pacientesRes.data?.data || pacientesRes.data || []);
      setMedicos(medicosRes.data?.data || medicosRes.data || []);
    } catch (err) {
      toast.error('Error cargando datos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenDialog = () => {
    setFormData({
      cita_id: '',
      medico_id: '',
      paciente_id: '',
      diagnostico: '',
      tratamiento: '',
      observaciones: '',
      fecha_consulta: new Date().toISOString().split('T')[0],
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post(endpoints.consultas, formData);
      toast.success('Consulta creada correctamente');
      handleCloseDialog();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al crear consulta');
    }
  };

  const getPacienteName = (pacienteId) => {
    if (typeof pacienteId === 'object') {
      return `${pacienteId.nombre || ''} ${pacienteId.apellido || ''}`;
    }
    const paciente = pacientes.find((p) => (p.id || p._id) === pacienteId);
    return paciente ? `${paciente.nombre} ${paciente.apellido}` : pacienteId;
  };

  const getMedicoName = (medicoId) => {
    if (typeof medicoId === 'object') {
      return `${medicoId.nombre || ''} ${medicoId.apellido || ''}`;
    }
    const medico = medicos.find((m) => (m.id || m._id) === medicoId);
    return medico ? `${medico.nombre} ${medico.apellido}` : medicoId;
  };

  const filteredConsultas = consultas.filter((c) => {
    const pacienteName = getPacienteName(c.paciente_id).toLowerCase();
    const medicoName = getMedicoName(c.medico_id).toLowerCase();
    return (
      pacienteName.includes(searchTerm.toLowerCase()) ||
      medicoName.includes(searchTerm.toLowerCase()) ||
      c.diagnostico?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Consultas Médicas
        </Typography>
        {canCreate && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenDialog}
            sx={{ bgcolor: 'primary.main' }}
          >
            Nueva Consulta
          </Button>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Buscar por paciente, médico o diagnóstico..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
          }}
          sx={{ maxWidth: 400 }}
        />
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={2}>
          {filteredConsultas.length === 0 ? (
            <Grid item xs={12}>
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  {searchTerm ? 'No se encontraron consultas' : 'No hay consultas registradas'}
                </Typography>
              </Paper>
            </Grid>
          ) : (
            filteredConsultas.map((consulta) => (
              <Grid item xs={12} md={6} key={consulta.id || consulta._id}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Box display="flex" alignItems="center" sx={{ mb: 2 }}>
                      <AssignmentIcon sx={{ fontSize: 40, color: 'primary.main', mr: 1 }} />
                      <Box>
                        <Typography variant="h6" component="div">
                          {getPacienteName(consulta.paciente_id)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Dr. {getMedicoName(consulta.medico_id)}
                        </Typography>
                      </Box>
                    </Box>

                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Fecha:</strong>{' '}
                      {consulta.fecha_consulta
                        ? new Date(consulta.fecha_consulta).toLocaleDateString()
                        : 'N/A'}
                    </Typography>

                    {consulta.diagnostico && (
                      <Box sx={{ mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Diagnóstico:</strong>
                        </Typography>
                        <Typography variant="body2">{consulta.diagnostico}</Typography>
                      </Box>
                    )}

                    {consulta.tratamiento && (
                      <Box sx={{ mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Tratamiento:</strong>
                        </Typography>
                        <Typography variant="body2">{consulta.tratamiento}</Typography>
                      </Box>
                    )}

                    {consulta.observaciones && (
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Observaciones:</strong>
                        </Typography>
                        <Typography variant="body2">{consulta.observaciones}</Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      )}

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>Nueva Consulta Médica</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <FormControl fullWidth required>
                <InputLabel>Cita</InputLabel>
                <Select
                  value={formData.cita_id}
                  onChange={(e) => {
                    const cita = citas.find((c) => (c.id || c._id) === e.target.value);
                    setFormData({
                      ...formData,
                      cita_id: e.target.value,
                      paciente_id: cita?.paciente_id || '',
                      medico_id: cita?.medico_id || '',
                    });
                  }}
                  label="Cita"
                >
                  {citas.map((c) => (
                    <MenuItem key={c.id || c._id} value={c.id || c._id}>
                      {c.fecha} {c.hora} - {getPacienteName(c.paciente_id)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth required>
                <InputLabel>Paciente</InputLabel>
                <Select
                  value={formData.paciente_id}
                  onChange={(e) => setFormData({ ...formData, paciente_id: e.target.value })}
                  label="Paciente"
                >
                  {pacientes.map((p) => (
                    <MenuItem key={p.id || p._id} value={p.id || p._id}>
                      {p.nombre} {p.apellido}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth required>
                <InputLabel>Médico</InputLabel>
                <Select
                  value={formData.medico_id}
                  onChange={(e) => setFormData({ ...formData, medico_id: e.target.value })}
                  label="Médico"
                >
                  {medicos.map((m) => (
                    <MenuItem key={m.id || m._id} value={m.id || m._id}>
                      {m.nombre} {m.apellido} - {m.especialidad}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Fecha de Consulta"
                type="date"
                value={formData.fecha_consulta}
                onChange={(e) => setFormData({ ...formData, fecha_consulta: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
                fullWidth
              />

              <TextField
                label="Diagnóstico"
                value={formData.diagnostico}
                onChange={(e) => setFormData({ ...formData, diagnostico: e.target.value })}
                multiline
                rows={3}
                fullWidth
              />

              <TextField
                label="Tratamiento"
                value={formData.tratamiento}
                onChange={(e) => setFormData({ ...formData, tratamiento: e.target.value })}
                multiline
                rows={3}
                fullWidth
              />

              <TextField
                label="Observaciones"
                value={formData.observaciones}
                onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                multiline
                rows={3}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancelar</Button>
            <Button type="submit" variant="contained">
              Crear
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
