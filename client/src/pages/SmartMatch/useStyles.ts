import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles((theme) => ({
  root: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: theme.spacing(4, 2, 8),
  },
  heading: {
    fontWeight: 800,
    marginBottom: theme.spacing(1),
  },
  subheading: {
    color: 'rgba(0,0,0,0.55)',
    marginBottom: theme.spacing(4),
  },
  card: {
    padding: theme.spacing(3),
    marginBottom: theme.spacing(4),
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(2),
  },
  photoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(2),
  },
  petPhoto: {
    width: 96,
    height: 96,
    borderRadius: 12,
    objectFit: 'cover',
    background: '#f1f1f1',
  },
  submit: {
    backgroundColor: '#ed4740',
    color: '#fff',
    alignSelf: 'flex-start',
    padding: theme.spacing(1, 4),
    '&:hover': { backgroundColor: '#d8392f' },
  },
  chip: {
    margin: theme.spacing(0.5),
  },
  petCard: {
    padding: theme.spacing(2),
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  matchScore: {
    fontWeight: 800,
    color: '#ed4740',
  },
  sectionTitle: {
    fontWeight: 700,
    margin: theme.spacing(2, 0, 1),
  },
  error: {
    color: '#ed4740',
  },
}));

export default useStyles;
