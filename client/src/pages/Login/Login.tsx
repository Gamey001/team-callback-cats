import { CssBaseline, Paper, Button, Box, Grid, Typography } from '@material-ui/core';
import useStyles from './useStyles';
import LoginForm from './LoginForm/LoginForm';
import { useLoginAndSignup } from '../../helpers/LoginAndSignup/useLoginAndSignup';
import AuthLink from '../../components/AuthLink/AuthLink';

export default function Login(): JSX.Element {
  const { loginHandleSubmit, logInAsDemo } = useLoginAndSignup();
  const classes = useStyles();

  return (
    <Grid container component="main" className={classes.root}>
      <CssBaseline />
      <Grid item xs={12} sm={8} md={7} elevation={6} component={Paper} className={classes.grid}>
        <Box className={classes.authWrapper}>
          <Box width="100%" maxWidth={450} p={3} alignSelf="center">
            <Grid container>
              <Grid item xs>
                <Typography className={classes.welcome} component="h1" variant="h5">
                  Welcome back!
                </Typography>
              </Grid>
            </Grid>
            <LoginForm handleSubmit={loginHandleSubmit} />
          </Box>
          <Box className={classes.demoLoginContainer}>
            <Box display="flex" style={{ gap: 8 }}>
              <Button onClick={() => logInAsDemo('owner')} size="small" variant="contained" color="secondary">
                {'OWNER DEMO LOGIN'}
              </Button>
              <Button onClick={() => logInAsDemo('sitter')} size="small" variant="contained" color="primary">
                {'SITTER DEMO LOGIN'}
              </Button>
            </Box>
            <AuthLink linkTo="/signup" asideText="Don't have an account?" btnText="Create account" />
          </Box>
          <Box p={1} alignSelf="center" />
        </Box>
      </Grid>
    </Grid>
  );
}
