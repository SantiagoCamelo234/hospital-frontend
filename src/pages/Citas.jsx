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
  IconButton,
  Typography,
  CircularProgress,
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Event as EventIcon,
} from '@mui/icons-material';
import axiosClient from '../api/axiosClient';
import { endpoints } from '../api/endpoints';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';

export default function Citas() {
  const { user } = useContext(AuthContext);
  const [citas, setCitas] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    paciente_id: '',
    medico_id: '',
    fecha: '',
    hora: '',
    motivo: '',
    estado: 'pendiente',
  });

  const canCreate = user?.rol === 'admin' || user?.rol === 'medico' || user?.rol === 'paciente';
  const isPaciente = user?.rol === 'paciente';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [citasRes, pacientesRes, medicosRes] = await Promise.all([
        axiosClient.get(endpoints.citas).catch(() => ({ data: { data: [] } })),
        axiosClient.get(endpoints.pacientes).catch(() => ({ data: { data: [] } })),
        axiosClient.get(endpoints.medicos).catch(() => ({ data: { data: [] } })),
      ]);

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
      paciente_id: isPaciente ? (user?.pacienteId || '') : '',
      medico_id: '',
      fecha: '',
      hora: '',
      motivo: '',
      estado: 'pendiente',
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Si es paciente, no enviar paciente_id (se obtendrá del email)
      let dataToSend;
      if (isPaciente) {
        const { paciente_id, ...rest } = formData;
        dataToSend = rest;
      } else {
        dataToSend = formData;
      }
      await axiosClient.post(endpoints.citas, dataToSend);
      toast.success('Cita creada correctamente');
      handleCloseDialog();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al crear cita');
    }
  };

  const handleEstadoChange = async (citaId, nuevoEstado) => {
    try {
      await axiosClient.patch(`${endpoints.citas}/${citaId}/estado`, { estado: nuevoEstado });
      toast.success('Estado de la cita actualizado');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al actualizar estado');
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

  const filteredCitas = citas.filter((c) => {
    // Si es paciente, solo mostrar sus propias citas
    if (isPaciente) {
      const pacienteEmail = typeof c.paciente_id === 'object' ? c.paciente_id?.email : null;
      const pacienteId = typeof c.paciente_id === 'object' ? (c.paciente_id?.id || c.paciente_id?._id) : c.paciente_id;
      // Por ahora, mostrar todas las citas, pero podríamos filtrar por email si está disponible
    }
    
    const pacienteName = getPacienteName(c.paciente_id).toLowerCase();
    const medicoName = getMedicoName(c.medico_id).toLowerCase();
    return (
      pacienteName.includes(searchTerm.toLowerCase()) ||
      medicoName.includes(searchTerm.toLowerCase()) ||
      c.motivo?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Citas
        </Typography>
        {canCreate && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenDialog}
            sx={{ bgcolor: 'primary.main' }}
          >
            Nueva Cita
          </Button>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Buscar por paciente, médico o motivo..."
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
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Fecha</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Hora</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Paciente</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Médico</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Motivo</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Estado</TableCell>
                {(canCreate || isPaciente) && (
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Acciones</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCitas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isPaciente || canCreate ? 7 : 6} align="center">
                    {searchTerm ? 'No se encontraron citas' : 'No hay citas registradas'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredCitas.map((cita) => {
                  const isMyCita = isPaciente && (
                    (typeof cita.paciente_id === 'object' && cita.paciente_id?.email === user?.email) ||
                    (typeof cita.paciente_id === 'string' || typeof cita.paciente_id === 'number')
                  );
                  const canEditEstado = canCreate || isMyCita;
                  
                  return (
                    <TableRow key={cita.id || cita._id} hover>
                      <TableCell>
                        {cita.fecha
                          ? new Date(cita.fecha).toLocaleDateString()
                          : 'N/A'}
                      </TableCell>
                      <TableCell>{cita.hora || 'N/A'}</TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <EventIcon sx={{ mr: 1, fontSize: 20, color: 'primary.main' }} />
                          {getPacienteName(cita.paciente_id)}
                        </Box>
                      </TableCell>
                      <TableCell>{getMedicoName(cita.medico_id)}</TableCell>
                      <TableCell>{cita.motivo || 'N/A'}</TableCell>
                      <TableCell>
                        {canEditEstado ? (
                          <FormControl size="small" sx={{ minWidth: 120 }}>
                            <Select
                              value={cita.estado || 'pendiente'}
                              onChange={(e) => handleEstadoChange(cita.id || cita._id, e.target.value)}
                              sx={{ height: 32 }}
                            >
                              <MenuItem value="pendiente">Pendiente</MenuItem>
                              <MenuItem value="confirmada">Confirmada</MenuItem>
                              <MenuItem value="cancelada">Cancelada</MenuItem>
                              <MenuItem value="realizada">Realizada</MenuItem>
                            </Select>
                          </FormControl>
                        ) : (
                          <Chip
                            label={cita.estado || 'pendiente'}
                            color={
                              cita.estado === 'realizada' || cita.estado === 'completada'
                                ? 'success'
                                : cita.estado === 'cancelada'
                                ? 'error'
                                : cita.estado === 'confirmada'
                                ? 'info'
                                : 'warning'
                            }
                            size="small"
                          />
                        )}
                      </TableCell>
                      {(canCreate || isPaciente) && (
                        <TableCell>
                          {isMyCita && (
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => handleEstadoChange(cita.id || cita._id, 'cancelada')}
                              disabled={cita.estado === 'cancelada' || cita.estado === 'realizada'}
                            >
                              Cancelar
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>Nueva Cita</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              {!isPaciente && (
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
              )}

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
                label="Fecha"
                type="date"
                value={formData.fecha}
                onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
                fullWidth
              />

              <TextField
                label="Hora"
                type="time"
                value={formData.hora}
                onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
                fullWidth
              />

              <TextField
                label="Motivo"
                value={formData.motivo}
                onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                multiline
                rows={3}
                fullWidth
              />

              {!isPaciente && (
                <FormControl fullWidth>
                  <InputLabel>Estado</InputLabel>
                  <Select
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                    label="Estado"
                  >
                    <MenuItem value="pendiente">Pendiente</MenuItem>
                    <MenuItem value="confirmada">Confirmada</MenuItem>
                    <MenuItem value="realizada">Realizada</MenuItem>
                    <MenuItem value="cancelada">Cancelada</MenuItem>
                  </Select>
                </FormControl>
              )}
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
