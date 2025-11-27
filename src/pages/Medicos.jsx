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
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  LocalHospital as HospitalIcon,
} from '@mui/icons-material';
import axiosClient from '../api/axiosClient';
import { endpoints } from '../api/endpoints';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';

export default function Medicos() {
  const { user } = useContext(AuthContext);
  const [medicos, setMedicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingMedico, setEditingMedico] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    especialidad: '',
    telefono: '',
    email: '',
    licencia_medica: '',
  });

  const canEdit = user?.rol === 'admin';

  const fetchMedicos = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(endpoints.medicos);
      setMedicos(res.data.data || res.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error cargando médicos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicos();
  }, []);

  const handleOpenDialog = (medico = null) => {
    if (medico) {
      setEditingMedico(medico);
      setFormData({
        nombre: medico.nombre || '',
        apellido: medico.apellido || '',
        especialidad: medico.especialidad || '',
        telefono: medico.telefono || '',
        email: medico.email || '',
        licencia_medica: medico.licencia_medica || '',
      });
    } else {
      setEditingMedico(null);
      setFormData({
        nombre: '',
        apellido: '',
        especialidad: '',
        telefono: '',
        email: '',
        licencia_medica: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingMedico(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingMedico) {
        await axiosClient.put(
          `${endpoints.medicos}/${editingMedico.id || editingMedico._id}`,
          formData
        );
        toast.success('Médico actualizado correctamente');
      } else {
        await axiosClient.post(endpoints.medicos, formData);
        toast.success('Médico creado correctamente');
      }
      handleCloseDialog();
      fetchMedicos();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar médico');
    }
  };

  const filteredMedicos = medicos.filter(
    (m) =>
      m.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.apellido?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.especialidad?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const especialidades = [...new Set(medicos.map((m) => m.especialidad).filter(Boolean))];

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Médicos
        </Typography>
        {canEdit && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{ bgcolor: 'primary.main' }}
          >
            Nuevo Médico
          </Button>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Buscar por nombre, apellido o especialidad..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
          }}
          sx={{ maxWidth: 400 }}
        />
      </Box>

      {especialidades.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Especialidades:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {especialidades.map((esp) => (
              <Chip
                key={esp}
                label={`${esp} (${medicos.filter((m) => m.especialidad === esp).length})`}
                color="primary"
                variant="outlined"
              />
            ))}
          </Box>
        </Box>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={2}>
          {filteredMedicos.length === 0 ? (
            <Grid item xs={12}>
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  {searchTerm ? 'No se encontraron médicos' : 'No hay médicos registrados'}
                </Typography>
              </Paper>
            </Grid>
          ) : (
            filteredMedicos.map((medico) => (
              <Grid item xs={12} sm={6} md={4} key={medico.id || medico._id}>
                <Card sx={{ height: '100%', '&:hover': { boxShadow: 6 } }}>
                  <CardContent>
                    <Box display="flex" alignItems="center" sx={{ mb: 2 }}>
                      <HospitalIcon sx={{ fontSize: 40, color: 'primary.main', mr: 1 }} />
                      <Box>
                        <Typography variant="h6" component="div">
                          {medico.nombre} {medico.apellido}
                        </Typography>
                        <Chip
                          label={medico.especialidad}
                          color="primary"
                          size="small"
                          sx={{ mt: 0.5 }}
                        />
                      </Box>
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      <strong>Email:</strong> {medico.email || 'N/A'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      <strong>Teléfono:</strong> {medico.telefono || 'N/A'}
                    </Typography>
                    {medico.licencia_medica && (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        <strong>Licencia:</strong> {medico.licencia_medica}
                      </Typography>
                    )}
                    {canEdit && (
                      <Box sx={{ mt: 2 }}>
                        <IconButton
                          color="primary"
                          onClick={() => handleOpenDialog(medico)}
                          size="small"
                        >
                          <EditIcon />
                        </IconButton>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      )}

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {editingMedico ? 'Editar Médico' : 'Nuevo Médico'}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                label="Nombre"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="Apellido"
                value={formData.apellido}
                onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="Especialidad"
                value={formData.especialidad}
                onChange={(e) => setFormData({ ...formData, especialidad: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                fullWidth
              />
              <TextField
                label="Teléfono"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                fullWidth
              />
              <TextField
                label="Licencia Médica"
                value={formData.licencia_medica}
                onChange={(e) => setFormData({ ...formData, licencia_medica: e.target.value })}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancelar</Button>
            <Button type="submit" variant="contained">
              {editingMedico ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
