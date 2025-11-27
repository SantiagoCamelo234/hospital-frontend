import React, { useEffect, useState, useContext } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
} from '@mui/material';
import {
  Search as SearchIcon,
  ExpandMore as ExpandMoreIcon,
  History as HistoryIcon,
  FilterList as FilterListIcon,
} from '@mui/icons-material';
import axiosClient from '../api/axiosClient';
import { endpoints } from '../api/endpoints';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';

export default function Auditoria() {
  const { user } = useContext(AuthContext);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEntidad, setFilterEntidad] = useState('');
  const [filterOperacion, setFilterOperacion] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      let url = endpoints.auditoria;
      if (filterEntidad) {
        url = `${endpoints.auditoria}/entidad/${filterEntidad}`;
      }
      const res = await axiosClient.get(url);
      setLogs(res.data.data || res.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error cargando auditoría');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [filterEntidad]);

  const entidades = [...new Set(logs.map((l) => l.entidad).filter(Boolean))];
  const operaciones = [...new Set(logs.map((l) => l.operacion).filter(Boolean))];

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      !searchTerm ||
      log.entidad?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.operacion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      JSON.stringify(log.datos_nuevos || log.datos_anteriores)
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesOperacion = !filterOperacion || log.operacion === filterOperacion;

    return matchesSearch && matchesOperacion;
  });

  const getOperationColor = (operacion) => {
    switch (operacion) {
      case 'create':
        return 'success';
      case 'update':
        return 'warning';
      case 'delete':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" alignItems="center" sx={{ mb: 3 }}>
        <HistoryIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Auditoría del Sistema
        </Typography>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
          <TextField
            placeholder="Buscar en auditoría..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
            sx={{ flex: 1, minWidth: 200 }}
          />

          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Entidad</InputLabel>
            <Select
              value={filterEntidad}
              onChange={(e) => setFilterEntidad(e.target.value)}
              label="Entidad"
            >
              <MenuItem value="">Todas</MenuItem>
              {entidades.map((ent) => (
                <MenuItem key={ent} value={ent}>
                  {ent}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Operación</InputLabel>
            <Select
              value={filterOperacion}
              onChange={(e) => setFilterOperacion(e.target.value)}
              label="Operación"
            >
              <MenuItem value="">Todas</MenuItem>
              {operaciones.map((op) => (
                <MenuItem key={op} value={op}>
                  {op}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            onClick={() => {
              setFilterEntidad('');
              setFilterOperacion('');
              setSearchTerm('');
            }}
          >
            Limpiar
          </Button>
        </Box>
      </Paper>

      {loading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Fecha/Hora</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Entidad</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Operación</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Usuario ID</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Registro ID</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Detalles</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No hay registros de auditoría
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log, index) => (
                  <TableRow key={log.id || log._id || index} hover>
                    <TableCell>
                      {log.timestamp || log.created_at
                        ? new Date(log.timestamp || log.created_at).toLocaleString()
                        : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Chip label={log.entidad} color="primary" size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={log.operacion}
                        color={getOperationColor(log.operacion)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{log.usuario_id || 'N/A'}</TableCell>
                    <TableCell>{log.registro_id || 'N/A'}</TableCell>
                    <TableCell>
                      <Accordion>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Typography variant="body2">Ver datos</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Box>
                            {log.datos_anteriores && (
                              <Box sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" color="text.secondary">
                                  Datos Anteriores:
                                </Typography>
                                <Paper
                                  sx={{
                                    p: 1,
                                    bgcolor: 'grey.100',
                                    maxHeight: 200,
                                    overflow: 'auto',
                                  }}
                                >
                                  <pre style={{ margin: 0, fontSize: '0.75rem' }}>
                                    {JSON.stringify(log.datos_anteriores, null, 2)}
                                  </pre>
                                </Paper>
                              </Box>
                            )}
                            {log.datos_nuevos && (
                              <Box>
                                <Typography variant="subtitle2" color="text.secondary">
                                  Datos Nuevos:
                                </Typography>
                                <Paper
                                  sx={{
                                    p: 1,
                                    bgcolor: 'grey.100',
                                    maxHeight: 200,
                                    overflow: 'auto',
                                  }}
                                >
                                  <pre style={{ margin: 0, fontSize: '0.75rem' }}>
                                    {JSON.stringify(log.datos_nuevos, null, 2)}
                                  </pre>
                                </Paper>
                              </Box>
                            )}
                          </Box>
                        </AccordionDetails>
                      </Accordion>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
