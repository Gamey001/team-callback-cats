import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles(() => ({
  nav: {
    backgroundColor: '#fff',
    padding: '.5rem 1rem',
    color: '#000',
    position: 'relative',
    '&:hover': {
      fontWeight: 'bolder',
    },
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '.5rem',
    fontWeight: 800,
    letterSpacing: '.5px',
    cursor: 'pointer',
    userSelect: 'none',
    transition: 'transform .2s ease',
    '&:hover': {
      transform: 'scale(1.04)',
    },
  },
  brandIcon: {
    fontSize: '1.6rem',
    lineHeight: 1,
    filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.15))',
  },
  brandText: {
    background: 'linear-gradient(90deg, #ed4740 0%, #ff8a5c 100%)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    color: '#ed4740',
  },
  publicLinks: {
    display: 'flex',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '.6rem',
    fontWeight: 600,
  },
  sitterLink: {
    marginRight: '2rem',
    textTransform: 'uppercase',
    textDecoration: 'underline',
    transition: 'all .2s ease',
    '&:hover, &:active': {
      color: '#ed4740',
      cursor: 'pointer',
    },
    '&:visited': {
      color: '#000',
    },
  },
  login: {
    color: '#ed4740',
    border: '1px solid #ed4740',
    marginRight: '1rem',
    padding: '.5rem 2rem',
    textTransform: 'uppercase',
  },
  signUp: {
    backgroundColor: '#ed4740',
    color: '#fff',
    border: '1px solid #fff',
    marginRight: '1rem',
    padding: '.5rem 2rem',
    textTransform: 'uppercase',
    boxShadow: 'none',
  },
  memberLinks: {
    display: 'flex',
    backgroundColor: 'transparent',
    justifyContent: 'space-around',
    alignItems: 'center',
    fontSize: '.6rem',
    listStyle: 'none',
  },
  memberLinkItem: {
    textDecoration: 'none',
    padding: '.5rem 1rem',
    margin: '0 .5rem',
    width: 'fit-content',
    fontSize: '.9rem',
    fontWeight: 600,
    '&:hover': {
      cursor: 'pointer',
      filter: 'brightness(110%)',
    },
    '&:visited': {
      color: '#000',
    },
  },
  userAvatar: {
    height: '3rem',
    width: '3rem',
  },
  profile: {
    position: 'relative',
  },
  profileDropdown: {
    position: 'absolute',
    right: 0,
    padding: '.25rem',
    width: '150px',
    listStyle: 'none',
    background: '#fff',
    borderRadius: '5px',
    boxShadow: '0px 2px 6px rgba(74,106,149,0.2)',
  },
  dropdownItem: {
    padding: '.25rem 1rem',
    fontSize: '.9rem',
    '&:hover': {
      cursor: 'pointer',
      filter: 'brightness(90%)',
    },
    '&:first-of-type': {
      borderBottom: '1px solid rgba(74,106,149,0.2)',
    },
    '&:visited': {
      color: '#000',
    },
  },
}));

export default useStyles;
