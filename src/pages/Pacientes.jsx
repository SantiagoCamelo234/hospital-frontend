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
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import axiosClient from '../api/axiosClient';
import { endpoints } from '../api/endpoints';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';

export default function Pacientes() {
  const { user } = useContext(AuthContext);
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingPaciente, setEditingPaciente] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    fecha_nacimiento: '',
    direccion: '',
  });

  const canEdit = user?.rol === 'admin';
  const canDelete = user?.rol === 'admin';

  const fetchPacientes = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(endpoints.pacientes);
      setPacientes(res.data.data || res.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error cargando pacientes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPacientes();
  }, []);

  const handleOpenDialog = (paciente = null) => {
    if (paciente) {
      setEditingPaciente(paciente);
      setFormData({
        nombre: paciente.nombre || '',
        apellido: paciente.apellido || '',
        email: paciente.email || '',
        telefono: paciente.telefono || '',
        fecha_nacimiento: paciente.fecha_nacimiento || '',
        direccion: paciente.direccion || '',
      });
    } else {
      setEditingPaciente(null);
      setFormData({
        nombre: '',
        apellido: '',
        email: '',
        telefono: '',
        fecha_nacimiento: '',
        direccion: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingPaciente(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPaciente) {
        await axiosClient.put(
          `${endpoints.pacientes}/${editingPaciente.id || editingPaciente._id}`,
          formData
        );
        toast.success('Paciente actualizado correctamente');
      } else {
        await axiosClient.post(endpoints.pacientes, formData);
        toast.success('Paciente creado correctamente');
      }
      handleCloseDialog();
      fetchPacientes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar paciente');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este paciente?')) return;
    try {
      await axiosClient.delete(`${endpoints.pacientes}/${id}`);
      toast.success('Paciente eliminado correctamente');
      fetchPacientes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al eliminar paciente');
    }
  };

  const filteredPacientes = pacientes.filter(
    (p) =>
      p.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.apellido?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Pacientes
        </Typography>
        {canEdit && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{ bgcolor: 'primary.main' }}
          >
            Nuevo Paciente
          </Button>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Buscar por nombre, apellido o email..."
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
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>ID</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Nombre</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Email</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Teléfono</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Fecha Nacimiento</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Dirección</TableCell>
                {canEdit && (
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Acciones</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPacientes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={canEdit ? 7 : 6} align="center">
                    {searchTerm ? 'No se encontraron pacientes' : 'No hay pacientes registrados'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredPacientes.map((paciente) => (
                  <TableRow key={paciente.id || paciente._id} hover>
                    <TableCell>{paciente.id || paciente._id}</TableCell>
                    <TableCell>
                      <strong>{paciente.nombre} {paciente.apellido}</strong>
                    </TableCell>
                    <TableCell>{paciente.email}</TableCell>
                    <TableCell>{paciente.telefono || 'N/A'}</TableCell>
                    <TableCell>
                      {paciente.fecha_nacimiento
                        ? new Date(paciente.fecha_nacimiento).toLocaleDateString()
                        : 'N/A'}
                    </TableCell>
                    <TableCell>{paciente.direccion || 'N/A'}</TableCell>
                    {canEdit && (
                      <TableCell>
                        <IconButton
                          color="primary"
                          onClick={() => handleOpenDialog(paciente)}
                          size="small"
                        >
                          <EditIcon />
                        </IconButton>
                        {canDelete && (
                          <IconButton
                            color="error"
                            onClick={() => handleDelete(paciente.id || paciente._id)}
                            size="small"
                          >
                            <DeleteIcon />
                          </IconButton>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {editingPaciente ? 'Editar Paciente' : 'Nuevo Paciente'}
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
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                fullWidth
              />
              <TextField
                label="Teléfono"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                fullWidth
              />
              <TextField
                label="Fecha de Nacimiento"
                type="date"
                value={formData.fecha_nacimiento}
                onChange={(e) => setFormData({ ...formData, fecha_nacimiento: e.target.value })}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                label="Dirección"
                value={formData.direccion}
                onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                multiline
                rows={2}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancelar</Button>
            <Button type="submit" variant="contained">
              {editingPaciente ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
