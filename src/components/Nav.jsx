import './Nav.css';

const links = ['projects', 'skills', 'resources', 'contact'];

const Nav = () => (
  <nav className="nav" aria-label="Main">
    <div className="container nav-inner">
      <a className="nav-home" href="#top">
        hamza<span>@usthb</span>
      </a>
      <ul>
        {links.map((id) => (
          <li key={id}>
            <a href={`#${id}`}>{id}</a>
          </li>
        ))}
      </ul>
    </div>
  </nav>
);

export default Nav;
