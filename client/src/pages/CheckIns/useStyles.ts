import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles((theme) => ({
  root: {
    maxWidth: 900,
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
  submit: {
    backgroundColor: '#ed4740',
    color: '#fff',
    alignSelf: 'flex-start',
    padding: theme.spacing(1, 4),
    '&:hover': { backgroundColor: '#d8392f' },
  },
  reportCard: {
    padding: theme.spacing(2.5),
    marginBottom: theme.spacing(2.5),
    borderLeft: '4px solid #ed4740',
  },
  mood: {
    fontWeight: 700,
  },
  thumbs: {
    display: 'flex',
    gap: theme.spacing(1),
    flexWrap: 'wrap',
    marginTop: theme.spacing(1.5),
  },
  thumb: {
    width: 80,
    height: 80,
    borderRadius: 8,
    objectFit: 'cover',
  },
  date: {
    color: 'rgba(0,0,0,0.45)',
    fontSize: 12,
  },
  error: {
    color: '#ed4740',
  },
  sectionTitle: {
    fontWeight: 700,
    margin: theme.spacing(1, 0),
  },
}));

export default useStyles;
