import { FC, useEffect, useState, ChangeEvent } from 'react';
import useStyles from './useStyles';
import Box from '@material-ui/core/Box';
import Grid from '@material-ui/core/Grid';
import Card from '@material-ui/core/Card';
import Button from '@material-ui/core/Button';
import Chip from '@material-ui/core/Chip';
import Avatar from '@material-ui/core/Avatar';
import Divider from '@material-ui/core/Divider';
import TextField from '@material-ui/core/TextField';
import Typography from '@material-ui/core/Typography';
import CircularProgress from '@material-ui/core/CircularProgress';
import { Pet, SitterMatch } from '../../interface/Pet';
import { createPet, getPets, getMatches, uploadPetImage } from '../../helpers/APICalls/pets';

const SmartMatch: FC = () => {
  const classes = useStyles();

  const [pets, setPets] = useState<Pet[]>([]);
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [needs, setNeeds] = useState('');
  const [location, setLocation] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [matches, setMatches] = useState<SitterMatch[]>([]);
  const [matching, setMatching] = useState(false);

  const loadPets = async () => {
    const data = await getPets();
    if (data.pets) setPets(data.pets);
  };

  useEffect(() => {
    loadPets();
  }, []);

  const handlePhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    const res = await uploadPetImage(file);
    setUploading(false);
    if (res.url) setPhotoUrl(res.url);
    else setError(res.error?.message || 'Photo upload failed');
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Please enter your pet’s name');
      return;
    }
    setSubmitting(true);
    setError('');
    const data = await createPet({ name, breed, needs, location, photoUrl });
    setSubmitting(false);
    if (data.pet) {
      setName('');
      setBreed('');
      setNeeds('');
      setLocation('');
      setPhotoUrl('');
      loadPets();
    } else {
      setError(data.error?.message || 'Could not create pet profile');
    }
  };

  const handleFindMatches = async (pet: Pet) => {
    setSelectedPet(pet);
    setMatches([]);
    setMatching(true);
    const data = await getMatches(pet._id);
    setMatching(false);
    if (data.matches) setMatches(data.matches);
    else setError(data.error?.message || 'Could not fetch matches');
  };

  return (
    <Box className={classes.root}>
      <Typography variant="h4" className={classes.heading}>
        🐾 AI Sitter Matchmaking
      </Typography>
      <Typography className={classes.subheading}>
        Upload your pet&apos;s photo and details. Our AI analyzes the breed, energy level, and care needs, then
        recommends the most compatible local sitters.
      </Typography>

      {/* Pet profile form */}
      <Card className={classes.card}>
        <Typography variant="h6" className={classes.sectionTitle}>
          Add a pet
        </Typography>
        <Box className={classes.form}>
          <TextField label="Pet name" variant="outlined" value={name} onChange={(e) => setName(e.target.value)} />
          <TextField label="Breed" variant="outlined" value={breed} onChange={(e) => setBreed(e.target.value)} />
          <TextField
            label="Behavioral / care needs"
            variant="outlined"
            multiline
            rows={2}
            value={needs}
            onChange={(e) => setNeeds(e.target.value)}
          />
          <TextField
            label="Location"
            variant="outlined"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <Box className={classes.photoRow}>
            {photoUrl ? (
              <img src={photoUrl} alt="pet" className={classes.petPhoto} />
            ) : (
              <div className={classes.petPhoto} />
            )}
            <Button variant="outlined" component="label" disabled={uploading}>
              {uploading ? 'Uploading…' : 'Upload photo'}
              <input type="file" accept="image/png,image/jpeg" hidden onChange={handlePhoto} />
            </Button>
          </Box>
          {error && <Typography className={classes.error}>{error}</Typography>}
          <Button className={classes.submit} onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Analyzing…' : 'Create & analyze'}
          </Button>
        </Box>
      </Card>

      {/* Pets list with AI analysis */}
      <Grid container spacing={3}>
        {pets.map((pet) => (
          <Grid item xs={12} md={6} key={pet._id}>
            <Card className={classes.petCard}>
              <Box display="flex" alignItems="center" style={{ gap: 12 }}>
                {pet.photoUrl ? <img src={pet.photoUrl} alt={pet.name} className={classes.petPhoto} /> : null}
                <Box>
                  <Typography variant="h6">{pet.name}</Typography>
                  <Typography color="textSecondary">
                    {pet.analysis?.breed || pet.breed || 'Unknown breed'}
                    {pet.analysis?.energyLevel ? ` · ${pet.analysis.energyLevel} energy` : ''}
                  </Typography>
                </Box>
              </Box>

              {pet.analysis && (
                <>
                  {pet.analysis.summary && (
                    <Typography style={{ marginTop: 12 }}>{pet.analysis.summary}</Typography>
                  )}
                  {pet.analysis.careRequirements?.length ? (
                    <>
                      <Typography className={classes.sectionTitle}>Care needs</Typography>
                      <Box>
                        {pet.analysis.careRequirements.map((c, i) => (
                          <Chip key={i} label={c} size="small" className={classes.chip} />
                        ))}
                      </Box>
                    </>
                  ) : null}
                  {pet.analysis.recommendedSitterTraits?.length ? (
                    <>
                      <Typography className={classes.sectionTitle}>Ideal sitter</Typography>
                      <Box>
                        {pet.analysis.recommendedSitterTraits.map((c, i) => (
                          <Chip key={i} label={c} size="small" color="primary" className={classes.chip} />
                        ))}
                      </Box>
                    </>
                  ) : null}
                </>
              )}

              <Box flexGrow={1} />
              <Button
                variant="contained"
                color="primary"
                style={{ marginTop: 16 }}
                onClick={() => handleFindMatches(pet)}
              >
                Find compatible sitters
              </Button>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Matches */}
      {selectedPet && (
        <Box mt={5}>
          <Divider />
          <Typography variant="h5" className={classes.sectionTitle} style={{ marginTop: 24 }}>
            Recommended sitters for {selectedPet.name}
          </Typography>
          {matching ? (
            <Box display="flex" alignItems="center" style={{ gap: 12 }}>
              <CircularProgress size={22} /> <Typography>Matching…</Typography>
            </Box>
          ) : matches.length === 0 ? (
            <Typography color="textSecondary">
              No available sitters found yet. (Sitters must mark themselves available.)
            </Typography>
          ) : (
            <Grid container spacing={3}>
              {matches.map((m) => (
                <Grid item xs={12} md={6} key={m.sitterId}>
                  <Card className={classes.petCard}>
                    <Box display="flex" alignItems="center" style={{ gap: 12 }}>
                      <Avatar src={m.sitter.profilePic} alt={m.sitter.username} />
                      <Box>
                        <Typography variant="h6">
                          {[m.sitter.firstName, m.sitter.lastName].filter(Boolean).join(' ') || m.sitter.username}
                        </Typography>
                        <Typography color="textSecondary">{m.sitter.location}</Typography>
                      </Box>
                      <Box flexGrow={1} />
                      <Typography variant="h5" className={classes.matchScore}>
                        {Math.round(m.score)}%
                      </Typography>
                    </Box>
                    <Typography style={{ marginTop: 12 }}>{m.reason}</Typography>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}
    </Box>
  );
};

export default SmartMatch;
