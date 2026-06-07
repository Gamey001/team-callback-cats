import { FC } from 'react';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../../context/useAuthContext';
import useStyles from './useStyles';
import { AppBar, Toolbar, Grid, Typography } from '@material-ui/core';
import PublicLinks from './PublicLinks';
import MemberLinks from './MemberLinks';

const Navbar: FC = () => {
  const classes = useStyles();
  const { loggedInUser } = useAuth();
  const history = useHistory();

  // Go to home page
  const handleClick = () => {
    history.push('/');
  };

  return (
    <AppBar className={classes.nav}>
      <Toolbar>
        <Grid justify="space-between" container>
          <Grid item>
            <Typography variant="h5" component="h1" className={classes.brand} onClick={handleClick}>
              <span role="img" aria-label="paw" className={classes.brandIcon}>
                🐾
              </span>
              <span className={classes.brandText}>Smart Sitter</span>
            </Typography>
          </Grid>
          <Grid item>{!loggedInUser ? <PublicLinks /> : <MemberLinks />}</Grid>
        </Grid>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
