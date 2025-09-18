import React from 'react';
import { Formik, Form, FieldArray, Field } from 'formik';
import * as Yup from 'yup'; // Import Yup for validation
import {
  Typography,
  Button,
  Box,
  TextField,
  MenuItem,
  IconButton,
  Grid,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import MainCard from 'components/MainCard';

// Validation Schema for AuditAxisForm
const validationSchema = Yup.object().shape({
  nomAxe: Yup.string().required('Le nom de l\'axe est requis'),
  description: Yup.string(),
  kpis: Yup.array().of(
    Yup.object().shape({
      nom: Yup.string().required('Le nom du KPI est requis'),
      valeur: Yup.string().required('La valeur du KPI est requise'),
      unite: Yup.string()
    })
  ),
  pointsForts: Yup.array().of(
    Yup.object().shape({
      description: Yup.string().required('La description du point fort est requise')
    })
  ),
  bugs: Yup.array().of(
    Yup.object().shape({
      description: Yup.string().required('La description du bug est requise'),
      impact: Yup.string().required('L\'impact est requis'),
      criticite: Yup.string().required('La criticité est requise'),
      recommandation: Yup.string().required('La recommandation est requise')
    })
  ),
  propositionsAmelioration: Yup.array().of(
    Yup.object().shape({
      description: Yup.string().required('La description de l\'amélioration est requise'),
      priorite: Yup.string().required('La priorité est requise'),
      estimationEffort: Yup.string().required('L\'estimation de l\'effort est requise')
    })
  )
});

const AuditAxisForm = ({ initialValues, onSubmit }) => {
  return (
    <Formik initialValues={initialValues} onSubmit={onSubmit} enableReinitialize validationSchema={validationSchema}>
      {({ values, handleChange, handleBlur, setFieldValue, errors, touched }) => (
        <Form>
          <MainCard title="Détails de l'Axe d'Audit" sx={{ mb: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Nom de l'Axe"
                  name="nomAxe"
                  value={values.nomAxe}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.nomAxe && Boolean(errors.nomAxe)}
                  helperText={touched.nomAxe && errors.nomAxe}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  name="description"
                  value={values.description}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  multiline
                  rows={3}
                  error={touched.description && Boolean(errors.description)}
                  helperText={touched.description && errors.description}
                />
              </Grid>
            </Grid>
          </MainCard>

          {/* KPIs Section */}
          <MainCard title="KPIs" sx={{ mb: 3 }}>
            <FieldArray name="kpis">
              {({ push, remove }) => (
                <Box>
                  {values.kpis.length > 0 &&
                    values.kpis.map((kpi, index) => (
                      <Card variant="outlined" sx={{ mb: 2, p: 2 }} key={index}>
                        <CardContent>
                          <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={4}>
                              <TextField
                                fullWidth
                                label="Nom du KPI"
                                name={`kpis.${index}.nom`}
                                value={kpi.nom}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={touched.kpis?.[index]?.nom && Boolean(errors.kpis?.[index]?.nom)}
                                helperText={touched.kpis?.[index]?.nom && errors.kpis?.[index]?.nom}
                              />
                            </Grid>
                            <Grid item xs={12} sm={3}>
                              <TextField
                                fullWidth
                                label="Valeur"
                                name={`kpis.${index}.valeur`}
                                value={kpi.valeur}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={touched.kpis?.[index]?.valeur && Boolean(errors.kpis?.[index]?.valeur)}
                                helperText={touched.kpis?.[index]?.valeur && errors.kpis?.[index]?.valeur}
                              />
                            </Grid>
                            <Grid item xs={12} sm={3}>
                              <TextField
                                fullWidth
                                label="Unité"
                                name={`kpis.${index}.unite`}
                                value={kpi.unite}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={touched.kpis?.[index]?.unite && Boolean(errors.kpis?.[index]?.unite)}
                                helperText={touched.kpis?.[index]?.unite && errors.kpis?.[index]?.unite}
                              />
                            </Grid>
                            <Grid item xs={12} sm={2} sx={{ textAlign: 'right' }}>
                              <IconButton color="error" onClick={() => remove(index)}>
                                <DeleteIcon />
                              </IconButton>
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    ))}
                  <Button variant="outlined" startIcon={<AddIcon />} onClick={() => push({ nom: '', valeur: '', unite: '' })}>
                    Ajouter un KPI
                  </Button>
                </Box>
              )}
            </FieldArray>
          </MainCard>

          {/* Points Forts Section */}
          <MainCard title="Points Forts" sx={{ mb: 3 }}>
            <FieldArray name="pointsForts">
              {({ push, remove }) => (
                <Box>
                  {values.pointsForts.length > 0 &&
                    values.pointsForts.map((pointFort, index) => (
                      <Card variant="outlined" sx={{ mb: 2, p: 2 }} key={index}>
                        <CardContent>
                          <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={10}>
                              <TextField
                                fullWidth
                                label="Description du Point Fort"
                                name={`pointsForts.${index}.description`}
                                value={pointFort.description}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                multiline
                                rows={2}
                                error={touched.pointsForts?.[index]?.description && Boolean(errors.pointsForts?.[index]?.description)}
                                helperText={touched.pointsForts?.[index]?.description && errors.pointsForts?.[index]?.description}
                              />
                            </Grid>
                            <Grid item xs={12} sm={2} sx={{ textAlign: 'right' }}>
                              <IconButton color="error" onClick={() => remove(index)}>
                                <DeleteIcon />
                              </IconButton>
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    ))}
                  <Button variant="outlined" startIcon={<AddIcon />} onClick={() => push({ description: '' })}>
                    Ajouter un Point Fort
                  </Button>
                </Box>
              )}
            </FieldArray>
          </MainCard>

          {/* Bugs Section */}
          <MainCard title="Bugs" sx={{ mb: 3 }}>
            <FieldArray name="bugs">
              {({ push, remove }) => (
                <Box>
                  {values.bugs.length > 0 &&
                    values.bugs.map((bug, index) => (
                      <Card variant="outlined" sx={{ mb: 2, p: 2 }} key={index}>
                        <CardContent>
                          <Grid container spacing={2}>
                            <Grid item xs={12}>
                              <TextField
                                fullWidth
                                label="Description du Bug"
                                name={`bugs.${index}.description`}
                                value={bug.description}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                multiline
                                rows={2}
                                error={touched.bugs?.[index]?.description && Boolean(errors.bugs?.[index]?.description)}
                                helperText={touched.bugs?.[index]?.description && errors.bugs?.[index]?.description}
                              />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <TextField
                                fullWidth
                                select
                                label="Impact"
                                name={`bugs.${index}.impact`}
                                value={bug.impact}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={touched.bugs?.[index]?.impact && Boolean(errors.bugs?.[index]?.impact)}
                                helperText={touched.bugs?.[index]?.impact && errors.bugs?.[index]?.impact}
                              >
                                <MenuItem value="faible">Faible</MenuItem>
                                <MenuItem value="moyen">Moyen</MenuItem>
                                <MenuItem value="eleve">Élevé</MenuItem>
                              </TextField>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <TextField
                                fullWidth
                                select
                                label="Criticité"
                                name={`bugs.${index}.criticite`}
                                value={bug.criticite}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={touched.bugs?.[index]?.criticite && Boolean(errors.bugs?.[index]?.criticite)}
                                helperText={touched.bugs?.[index]?.criticite && errors.bugs?.[index]?.criticite}
                              >
                                <MenuItem value="mineur">Mineur</MenuItem>
                                <MenuItem value="majeur">Majeur</MenuItem>
                                <MenuItem value="bloquant">Bloquant</MenuItem>
                              </TextField>
                            </Grid>
                            <Grid item xs={12} sm={4} sx={{ textAlign: 'right' }}>
                              <IconButton color="error" onClick={() => remove(index)}>
                                <DeleteIcon />
                              </IconButton>
                            </Grid>
                            <Grid item xs={12}>
                              <TextField
                                fullWidth
                                label="Recommandation"
                                name={`bugs.${index}.recommandation`}
                                value={bug.recommandation}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                multiline
                                rows={2}
                                error={touched.bugs?.[index]?.recommandation && Boolean(errors.bugs?.[index]?.recommandation)}
                                helperText={touched.bugs?.[index]?.recommandation && errors.bugs?.[index]?.recommandation}
                              />
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    ))}
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => push({ description: '', impact: 'faible', criticite: 'mineur', recommandation: '' })}
                  >
                    Ajouter un Bug
                  </Button>
                </Box>
              )}
            </FieldArray>
          </MainCard>

          {/* Propositions d'Amélioration Section */}
          <MainCard title="Propositions d'Amélioration" sx={{ mb: 3 }}>
            <FieldArray name="propositionsAmelioration">
              {({ push, remove }) => (
                <Box>
                  {values.propositionsAmelioration.length > 0 &&
                    values.propositionsAmelioration.map((proposition, index) => (
                      <Card variant="outlined" sx={{ mb: 2, p: 2 }} key={index}>
                        <CardContent>
                          <Grid container spacing={2}>
                            <Grid item xs={12}>
                              <TextField
                                fullWidth
                                label="Description de l'Amélioration"
                                name={`propositionsAmelioration.${index}.description`}
                                value={proposition.description}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                multiline
                                rows={2}
                                error={touched.propositionsAmelioration?.[index]?.description && Boolean(errors.propositionsAmelioration?.[index]?.description)}
                                helperText={touched.propositionsAmelioration?.[index]?.description && errors.propositionsAmelioration?.[index]?.description}
                              />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <TextField
                                fullWidth
                                select
                                label="Priorité"
                                name={`propositionsAmelioration.${index}.priorite`}
                                value={proposition.priorite}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={touched.propositionsAmelioration?.[index]?.priorite && Boolean(errors.propositionsAmelioration?.[index]?.priorite)}
                                helperText={touched.propositionsAmelioration?.[index]?.priorite && errors.propositionsAmelioration?.[index]?.priorite}
                              >
                                <MenuItem value="faible">Faible</MenuItem>
                                <MenuItem value="moyenne">Moyenne</MenuItem>
                                <MenuItem value="elevee">Élevée</MenuItem>
                              </TextField>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                              <TextField
                                fullWidth
                                select
                                label="Estimation de l'Effort"
                                name={`propositionsAmelioration.${index}.estimationEffort`}
                                value={proposition.estimationEffort}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={touched.propositionsAmelioration?.[index]?.estimationEffort && Boolean(errors.propositionsAmelioration?.[index]?.estimationEffort)}
                                helperText={touched.propositionsAmelioration?.[index]?.estimationEffort && errors.propositionsAmelioration?.[index]?.estimationEffort}
                              >
                                <MenuItem value="court">Court terme</MenuItem>
                                <MenuItem value="moyen">Moyen terme</MenuItem>
                                <MenuItem value="long">Long terme</MenuItem>
                              </TextField>
                            </Grid>
                            <Grid item xs={12} sm={4} sx={{ textAlign: 'right' }}>
                              <IconButton color="error" onClick={() => remove(index)}>
                                <DeleteIcon />
                              </IconButton>
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    ))}
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => push({ description: '', priorite: 'faible', estimationEffort: 'court' })}
                  >
                    Ajouter une Proposition d'Amélioration
                  </Button>
                </Box>
              )}
            </FieldArray>
          </MainCard>

          <Button type="submit" variant="contained" sx={{ mt: 2 }}>
            Enregistrer l'Axe d'Audit
          </Button>
        </Form>
      )}
    </Formik>
  );
};

export default AuditAxisForm;