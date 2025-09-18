import { useState } from 'react';
import { Typography, Button, Box, Grid, Divider, Card, CardContent, IconButton, TextField, MenuItem, Snackbar, Alert } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, ArrowBack as ArrowBackIcon, PictureAsPdf as PictureAsPdfIcon } from '@mui/icons-material';
import MainCard from 'components/MainCard';
import AuditAxisForm from 'components/audit/AuditAxisForm'; // Import the new component
import { v4 as uuidv4 } from 'uuid'; // For unique IDs

const BACKEND_URL = 'https://5000-c32dc5fe-97b2-4381-87ae-6a4e4c2e3b18.proxy.daytona.works'; // Replace with your actual backend URL

const AuditReports = () => {
  const [reports, setReports] = useState([]); // Placeholder for audit reports
  const [isCreatingNewReport, setIsCreatingNewReport] = useState(false);
  const [currentReportAxes, setCurrentReportAxes] = useState([]);
  const [reportName, setReportName] = useState('');
  const [reportPeriodType, setReportPeriodType] = useState('personnalisé');
  const [reportDateDebut, setReportDateDebut] = useState('');
  const [reportDateFin, setReportDateFin] = useState('');
  const [selectedReport, setSelectedReport] = useState(null); // State for viewing a specific report
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  };

  const showSnackbar = (message, severity) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleCreateNewReportClick = () => {
    setIsCreatingNewReport(true);
    setSelectedReport(null); // Clear selected report when creating new one
    setReportName('');
    setReportPeriodType('personnalisé');
    setReportDateDebut('');
    setReportDateFin('');
    setCurrentReportAxes([]);
    handleAddAxis(); // Add the first empty axis form
  };

  const handleAddAxis = () => {
    setCurrentReportAxes([
      ...currentReportAxes,
      {
        id: uuidv4(),
        nomAxe: '',
        description: '',
        kpis: [],
        pointsForts: [],
        bugs: [],
        propositionsAmelioration: []
      }
    ]);
  };

  const handleSaveAxis = (axisData, axisId) => {
    setCurrentReportAxes(
      currentReportAxes.map((axis) => (axis.id === axisId ? { ...axis, ...axisData } : axis))
    );
  };

  const handleRemoveAxis = (axisId) => {
    setCurrentReportAxes(currentReportAxes.filter((axis) => axis.id !== axisId));
    showSnackbar('Axe d\'audit supprimé.', 'info');
  };

  const handleSaveReport = () => {
    if (!reportName.trim()) {
      showSnackbar('Le nom du rapport est requis.', 'error');
      return;
    }
    if (currentReportAxes.length === 0) {
      showSnackbar('Veuillez ajouter au moins un axe d\'audit.', 'error');
      return;
    }

    const newReport = {
      id: uuidv4(),
      nomRapport: reportName,
      dateCreation: new Date().toISOString(),
      periodeAudit: {
        type: reportPeriodType,
        dateDebut: reportPeriodType === 'personnalisé' ? reportDateDebut : undefined,
        dateFin: reportPeriodType === 'personnalisé' ? reportDateFin : undefined
      },
      axesAudit: currentReportAxes,
      elementsReassurance: {
        temoignagesAvisClients: false,
        certificationsLabelsQualite: false,
        politiqConfidentialiteSecurite: false,
        autresElements: ''
      }
    };
    setReports([...reports, newReport]);
    setIsCreatingNewReport(false);
    showSnackbar('Rapport sauvegardé avec succès !', 'success');
  };

  const handleViewReport = (report) => {
    setSelectedReport(report);
    setIsCreatingNewReport(false); // Ensure we are not in creation mode
  };

  const handleDeleteReport = (reportId) => {
    setReports(reports.filter((report) => report.id !== reportId));
    if (selectedReport && selectedReport.id === reportId) {
      setSelectedReport(null); // Clear selected report if it was deleted
    }
    showSnackbar('Rapport supprimé.', 'info');
  };

  const handleExportPdf = async (report) => {
    try {
      const response = await fetch(`${BACKEND_URL}/generate-pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(report),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${report.nomRapport.replace(/\s/g, '_')}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        showSnackbar('PDF généré et téléchargé avec succès !', 'success');
      } else {
        const errorData = await response.json();
        console.error('Erreur lors de la génération du PDF:', errorData.error);
        showSnackbar(`Erreur lors de la génération du PDF: ${errorData.error}`, 'error');
      }
    } catch (error) {
      console.error('Erreur réseau ou serveur:', error);
      showSnackbar('Erreur réseau ou serveur lors de la génération du PDF.', 'error');
    }
  };

  if (isCreatingNewReport) {
    return (
      <MainCard title="Créer un nouveau Rapport d'Audit">
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Nom du Rapport"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              sx={{ mb: 2 }}
              required
              error={!reportName.trim()}
              helperText={!reportName.trim() && "Le nom du rapport est requis"}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              select
              label="Période d'Audit"
              value={reportPeriodType}
              onChange={(e) => setReportPeriodType(e.target.value)}
              sx={{ mb: 2 }}
            >
              <MenuItem value="mensuel">Mensuel</MenuItem>
              <MenuItem value="trimestriel">Trimestriel</MenuItem>
              <MenuItem value="semestriel">Semestriel</MenuItem>
              <MenuItem value="annuel">Annuel</MenuItem>
              <MenuItem value="personnalisé">Personnalisé</MenuItem>
            </TextField>
          </Grid>
          {reportPeriodType === 'personnalisé' && (
            <>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date de Début"
                  type="date"
                  value={reportDateDebut}
                  onChange={(e) => setReportDateDebut(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{ mb: 2 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date de Fin"
                  type="date"
                  value={reportDateFin}
                  onChange={(e) => setReportDateFin(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{ mb: 2 }}
                />
              </Grid>
            </>
          )}
        </Grid>

        <Divider sx={{ my: 3 }} />

        {currentReportAxes.map((axis, index) => (
          <Box key={axis.id} sx={{ mb: 4 }}>
            <Typography variant="h5" sx={{ mb: 2 }}>
              Axe d'Audit #{index + 1}
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => handleRemoveAxis(axis.id)}
                sx={{ ml: 2 }}
              >
                Supprimer cet Axe
              </Button>
            </Typography>
            <AuditAxisForm
              initialValues={axis}
              onSubmit={(values) => handleSaveAxis(values, axis.id)}
            />
            <Divider sx={{ my: 3 }} />
          </Box>
        ))}

        <Button variant="outlined" startIcon={<AddIcon />} onClick={handleAddAxis} sx={{ mr: 2 }}>
          Ajouter un Axe d'Audit
        </Button>
        <Button variant="contained" onClick={handleSaveReport}>
          Sauvegarder le Rapport
        </Button>
        <Button variant="text" onClick={() => setIsCreatingNewReport(false)} sx={{ ml: 2 }}>
          Annuler
        </Button>
      </MainCard>
    );
  }

  if (selectedReport) {
    return (
      <MainCard title={`Détails du Rapport: ${selectedReport.nomRapport}`}>
        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => setSelectedReport(null)}>
            Retour à la liste des rapports
          </Button>
          <Button variant="contained" startIcon={<PictureAsPdfIcon />} onClick={() => handleExportPdf(selectedReport)}>
            Exporter en PDF
          </Button>
        </Box>
        <Typography variant="h6">Créé le: {new Date(selectedReport.dateCreation).toLocaleDateString()}</Typography>
        <Typography variant="h6">Période d'Audit: {selectedReport.periodeAudit.type}</Typography>
        {selectedReport.periodeAudit.dateDebut && (
          <Typography variant="h6">Du: {new Date(selectedReport.periodeAudit.dateDebut).toLocaleDateString()} au {new Date(selectedReport.periodeAudit.dateFin).toLocaleDateString()}</Typography>
        )}
        <Divider sx={{ my: 3 }} />
        {selectedReport.axesAudit.map((axis, index) => (
          <Box key={axis.id} sx={{ mb: 4 }}>
            <Typography variant="h5" gutterBottom>{axis.nomAxe}</Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>{axis.description}</Typography>

            {axis.kpis.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6">KPIs:</Typography>
                <ul>
                  {axis.kpis.map((kpi, kpiIndex) => (
                    <li key={kpiIndex}>{kpi.nom}: {kpi.valeur} {kpi.unite}</li>
                  ))}
                </ul>
              </Box>
            )}

            {axis.pointsForts.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6">Points Forts:</Typography>
                <ul>
                  {axis.pointsForts.map((pf, pfIndex) => (
                    <li key={pfIndex}>{pf.description}</li>
                  ))}
                </ul>
              </Box>
            )}

            {axis.bugs.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6">Bugs:</Typography>
                <ul>
                  {axis.bugs.map((bug, bugIndex) => (
                    <li key={bugIndex}>
                      {bug.description} (Impact: {bug.impact}, Criticité: {bug.criticite}) - Recommandation: {bug.recommandation}
                    </li>
                  ))}
                </ul>
              </Box>
            )}

            {axis.propositionsAmelioration.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6">Propositions d'Amélioration:</Typography>
                <ul>
                  {axis.propositionsAmelioration.map((prop, propIndex) => (
                    <li key={propIndex}>
                      {prop.description} (Priorité: {prop.priorite}, Effort: {prop.estimationEffort})
                    </li>
                  ))}
                </ul>
              </Box>
            )}
            <Divider sx={{ my: 2 }} />
          </Box>
        ))}
      </MainCard>
    );
  }

  return (
    <MainCard title="Gestion des Rapports d'Audit">
      <Typography variant="body2" sx={{ mb: 2 }}>
        Bienvenue dans la section de gestion des rapports d'audit.
        Ici, vous pourrez créer, visualiser et exporter vos rapports.
      </Typography>
      <Button variant="contained" onClick={handleCreateNewReportClick}>
        Créer un nouveau rapport
      </Button>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Rapports Existants
        </Typography>
        {reports.length === 0 ? (
          <Typography variant="body2">Aucun rapport d'audit créé pour le moment.</Typography>
        ) : (
          <Grid container spacing={2}>
            {reports.map((report) => (
              <Grid item xs={12} sm={6} md={4} key={report.id}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>{report.nomRapport}</Typography>
                    <Typography variant="body2">Créé le: {new Date(report.dateCreation).toLocaleDateString()}</Typography>
                    <Typography variant="body2">Période: {report.periodeAudit.type}</Typography>
                    {report.periodeAudit.dateDebut && (
                      <Typography variant="body2">Du: {new Date(report.periodeAudit.dateDebut).toLocaleDateString()} au {new Date(report.periodeAudit.dateFin).toLocaleDateString()}</Typography>
                    )}
                    <Typography variant="body2">Axes: {report.axesAudit.length}</Typography>
                    <Box sx={{ mt: 2 }}>
                      <Button variant="outlined" size="small" sx={{ mr: 1 }} onClick={() => handleViewReport(report)}>Voir</Button>
                      <Button variant="outlined" color="error" size="small" onClick={() => handleDeleteReport(report.id)}>Supprimer</Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleSnackbarClose}>
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </MainCard>
  );
};

export default AuditReports;