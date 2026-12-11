import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons';
function Header(props) {

    const themeChange = props.themeChange;
    const theme = props.theme;
    const [menuOpen, setMenuOpen] = useState(false);


    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    }
    return(
        <header className="header">

            <nav className="nav fixed-top" id="mainNav">
                <div className="container-fluid">

                    <div className="d-flex justify-content-space-between">
                        <a className="navbar-brand js-scroll-trigger" href="#page-top">
                            <span className="smiley">:)</span>
                            <span>Good<em>news</em></span>
                        </a>
                        
            
                        <div className="d-flex headercontainer">
                            <div className={`desktopmenu ${menuOpen?'shown':''}`}>
                                {props.pages.map((page) => (
                                    <Link key={page.id} className="nav-link pageToggle" to={`/${page.path}`} onClick={() => setMenuOpen(false)}>
                                        {page.label}
                                    </Link>
                                ))}
                            </div>
                            <button type="button" className="btn btn-secondary me-2" aria-pressed={props.editing} onClick={() => props.setEditing(!props.editing)}>
                                {props.editing ? 'Done editing' : 'Edit layout'}
                            </button>
                    
                            <a className="btn btn-secondary themeToggle" 
                                onClick={() => themeChange(theme)}
                                href="#">
                                <FontAwesomeIcon icon={theme === "dark" ? faSun : faMoon} aria-hidden="true" className="me-1" />
                                {theme === "dark" ? "Light" : "Dark"}
                            </a>

                            <a className='btn btn-secondary menutoggle ms-3' onClick={toggleMenu}>
                                <i className="fas fa-bars"></i> &equiv;
                            </a>
                        </div>
                    
                        
                    </div>
               </div>
            </nav>
        </header>
    )

}

export default Header;
