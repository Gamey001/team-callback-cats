import { FC, useEffect, useState, ChangeEvent } from 'react';
import useStyles from './useStyles';
import Box from '@material-ui/core/Box';
import Card from '@material-ui/core/Card';
import Button from '@material-ui/core/Button';
import Select from '@material-ui/core/Select';
import MenuItem from '@material-ui/core/MenuItem';
import TextField from '@material-ui/core/TextField';
import Typography from '@material-ui/core/Typography';
import FormControl from '@material-ui/core/FormControl';
import InputLabel from '@material-ui/core/InputLabel';
import CircularProgress from '@material-ui/core/CircularProgress';
import { Pet } from '../../interface/Pet';
import { CheckIn } from '../../interface/CheckIn';
import { getPets } from '../../helpers/APICalls/pets';
import { createCheckIn, getCheckIns, uploadCheckinImages } from '../../helpers/APICalls/checkins';

const CheckIns: FC = () => {
  const classes = useStyles();

  const [pets, setPets] = useState<Pet[]>([]);
  const [petId, setPetId] = useState('');
  const [notes, setNotes] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPets().then((data) => {
      if (data.pets) {
        setPets(data.pets);
        if (data.pets.length && !petId) setPetId(data.pets[0]._id);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadCheckIns = async (id: string) => {
    if (!id) return;
    setLoading(true);
    const data = await getCheckIns(id);
    setLoading(false);
    if (data.checkIns) setCheckIns(data.checkIns);
  };

  useEffect(() => {
    loadCheckIns(petId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [petId]);

  const handlePhotos = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (!files.length) return;
    setUploading(true);
    setError('');
    const res = await uploadCheckinImages(files);
    setUploading(false);
    if (res.urls) setPhotoUrls(res.urls);
    else setError(res.error?.message || 'Photo upload failed');
  };

  const handleSubmit = async () => {
    if (!petId) {
      setError('Select a pet first');
      return;
    }
    setSubmitting(true);
    setError('');
    const data = await createCheckIn({ petId, notes, photoUrls });
    setSubmitting(false);
    if (data.checkIn) {
      setNotes('');
      setPhotoUrls([]);
      loadCheckIns(petId);
    } else {
      setError(data.error?.message || 'Could not post check-in');
    }
  };

  return (
    <Box className={classes.root}>
      <Typography variant="h4" className={classes.heading}>
        🐾 Smart Check-ins
      </Typography>
      <Typography className={classes.subheading}>
        Sitters share quick notes and photos. Our AI turns them into a warm daily report on your pet&apos;s mood,
        activities, and well-being.
      </Typography>

      <Card className={classes.card}>
        <FormControl variant="outlined" fullWidth style={{ marginBottom: 16 }}>
          <InputLabel id="pet-label">Pet</InputLabel>
          <Select labelId="pet-label" label="Pet" value={petId} onChange={(e) => setPetId(e.target.value as string)}>
            {pets.map((p) => (
              <MenuItem key={p._id} value={p._id}>
                {p.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Box className={classes.form}>
          <TextField
            label="How is the pet doing? (notes)"
            variant="outlined"
            multiline
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Box display="flex" alignItems="center" style={{ gap: 12 }}>
            <Button variant="outlined" component="label" disabled={uploading}>
              {uploading ? 'Uploading…' : 'Add photos'}
              <input type="file" accept="image/png,image/jpeg" hidden multiple onChange={handlePhotos} />
            </Button>
            {photoUrls.length > 0 && <Typography>{photoUrls.length} photo(s) ready</Typography>}
          </Box>
          {photoUrls.length > 0 && (
            <Box className={classes.thumbs}>
              {photoUrls.map((u) => (
                <img key={u} src={u} alt="check-in" className={classes.thumb} />
              ))}
            </Box>
          )}
          {error && <Typography className={classes.error}>{error}</Typography>}
          <Button className={classes.submit} onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Generating report…' : 'Post check-in'}
          </Button>
        </Box>
      </Card>

      <Typography variant="h5" className={classes.sectionTitle}>
        Daily reports
      </Typography>

      {loading ? (
        <Box display="flex" alignItems="center" style={{ gap: 12 }}>
          <CircularProgress size={22} /> <Typography>Loading…</Typography>
        </Box>
      ) : checkIns.length === 0 ? (
        <Typography color="textSecondary">No check-ins yet for this pet.</Typography>
      ) : (
        checkIns.map((c) => (
          <Card key={c._id} className={classes.reportCard}>
            {c.createdAt && (
              <Typography className={classes.date}>{new Date(c.createdAt).toLocaleString()}</Typography>
            )}
            {c.aiReport ? (
              <>
                {c.aiReport.mood && (
                  <Typography className={classes.mood}>Mood: {c.aiReport.mood}</Typography>
                )}
                {c.aiReport.summary && <Typography style={{ marginTop: 6 }}>{c.aiReport.summary}</Typography>}
                {c.aiReport.activities?.length ? (
                  <Typography style={{ marginTop: 6 }}>
                    <strong>Activities:</strong> {c.aiReport.activities.join(', ')}
                  </Typography>
                ) : null}
                {c.aiReport.wellbeing && (
                  <Typography style={{ marginTop: 6 }}>
                    <strong>Well-being:</strong> {c.aiReport.wellbeing}
                  </Typography>
                )}
              </>
            ) : (
              <Typography>{c.notes}</Typography>
            )}
            {c.photoUrls?.length ? (
              <Box className={classes.thumbs}>
                {c.photoUrls.map((u) => (
                  <img key={u} src={u} alt="check-in" className={classes.thumb} />
                ))}
              </Box>
            ) : null}
          </Card>
        ))
      )}
    </Box>
  );
};

export default CheckIns;
