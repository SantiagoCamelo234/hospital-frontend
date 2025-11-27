import React, { useState } from 'react';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Link,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
} from '@mui/material';
import { LocalHospital as HospitalIcon } from '@mui/icons-material';
import axiosClient from '../api/axiosClient';
import { endpoints } from '../api/endpoints';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre_usuario: '',
    email: '',
    password: '',
    rol: '',
    // Campos para paciente
    nombre: '',
    apellido: '',
    telefono: '',
    fecha_nacimiento: '',
    direccion: '',
    // Campos para médico
    especialidad: '',
    licencia_medica: '',
  });
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      // Preparar datos según el rol
      const dataToSend = {
        nombre_usuario: form.nombre_usuario,
        email: form.email,
        password: form.password,
        rol: form.rol,
      };

      if (form.rol === 'paciente') {
        dataToSend.nombre = form.nombre;
        dataToSend.apellido = form.apellido;
        if (form.telefono) dataToSend.telefono = form.telefono;
        if (form.fecha_nacimiento) dataToSend.fecha_nacimiento = form.fecha_nacimiento;
        if (form.direccion) dataToSend.direccion = form.direccion;
      } else if (form.rol === 'medico') {
        dataToSend.nombre = form.nombre;
        dataToSend.apellido = form.apellido;
        dataToSend.especialidad = form.especialidad;
        dataToSend.licencia_medica = form.licencia_medica;
        if (form.telefono) dataToSend.telefono = form.telefono;
      }

      await axiosClient.post(endpoints.auth.register, dataToSend);
      toast.success('Usuario registrado exitosamente. Inicia sesión');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al registrar');
    } finally {
      setBusy(false);
    }
  };

  const showPacienteFields = form.rol === 'paciente';
  const showMedicoFields = form.rol === 'medico';

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <HospitalIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            Crear Cuenta
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Regístrate para acceder al sistema
          </Typography>

          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%', mt: 1 }}>
            <FormControl fullWidth margin="normal" required>
              <InputLabel id="rol-label">Rol</InputLabel>
              <Select
                labelId="rol-label"
                id="rol"
                name="rol"
                value={form.rol}
                label="Rol"
                onChange={handleChange}
              >
                <MenuItem value="paciente">Paciente</MenuItem>
                <MenuItem value="medico">Médico</MenuItem>
                <MenuItem value="admin">Administrador</MenuItem>
              </Select>
            </FormControl>

            <TextField
              margin="normal"
              required
              fullWidth
              id="nombre_usuario"
              label="Nombre de Usuario"
              name="nombre_usuario"
              autoComplete="username"
              autoFocus
              value={form.nombre_usuario}
              onChange={handleChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Correo Electrónico"
              name="email"
              autoComplete="email"
              type="email"
              value={form.email}
              onChange={handleChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Contraseña"
              type="password"
              id="password"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
            />

            {/* Campos para Paciente */}
            {showPacienteFields && (
              <>
                <Typography variant="h6" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>
                  Datos del Paciente
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      fullWidth
                      id="nombre"
                      label="Nombre"
                      name="nombre"
                      value={form.nombre}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      fullWidth
                      id="apellido"
                      label="Apellido"
                      name="apellido"
                      value={form.apellido}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      id="telefono"
                      label="Teléfono"
                      name="telefono"
                      type="tel"
                      value={form.telefono}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      id="fecha_nacimiento"
                      label="Fecha de Nacimiento"
                      name="fecha_nacimiento"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                      value={form.fecha_nacimiento}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      id="direccion"
                      label="Dirección"
                      name="direccion"
                      multiline
                      rows={2}
                      value={form.direccion}
                      onChange={handleChange}
                    />
                  </Grid>
                </Grid>
              </>
            )}

            {/* Campos para Médico */}
            {showMedicoFields && (
              <>
                <Typography variant="h6" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>
                  Datos del Médico
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      fullWidth
                      id="nombre"
                      label="Nombre"
                      name="nombre"
                      value={form.nombre}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      fullWidth
                      id="apellido"
                      label="Apellido"
                      name="apellido"
                      value={form.apellido}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      fullWidth
                      id="especialidad"
                      label="Especialidad"
                      name="especialidad"
                      value={form.especialidad}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      required
                      fullWidth
                      id="licencia_medica"
                      label="Licencia Médica"
                      name="licencia_medica"
                      value={form.licencia_medica}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      id="telefono"
                      label="Teléfono"
                      name="telefono"
                      type="tel"
                      value={form.telefono}
                      onChange={handleChange}
                    />
                  </Grid>
                </Grid>
              </>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2, py: 1.5 }}
              disabled={busy || !form.rol}
            >
              {busy ? <CircularProgress size={24} /> : 'Crear Cuenta'}
            </Button>
            <Box textAlign="center">
              <Link
                component="button"
                variant="body2"
                onClick={() => navigate('/login')}
                sx={{ cursor: 'pointer' }}
              >
                ¿Ya tienes cuenta? Inicia sesión
              </Link>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}
