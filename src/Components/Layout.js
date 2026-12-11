import { Outlet, Link } from "react-router-dom";
import Header from "../Components/Header";
import ContentFilters from "./ContentFilters";


// Not touching Column components. Will modify them later

function Layout(props) {


    return (
    <>
        <Header themeChange={props.themeChange} theme={props.theme} pages={props.pages} editing={props.editing} setEditing={props.setEditing} />
        <div className="wrapper mt-4 container-fluid">
            {props.error && <div role="alert" className="alert alert-warning">{props.error}</div>}
            {!props.editing && props.filterError && <div role="alert" className="alert alert-warning">{props.filterError}</div>}
            {props.editing && <ContentFilters words={props.filters} updateFilters={props.updateFilters} saveError={props.filterError} />}
            <Outlet />
      
        </div>
    </>
    );

}

export default Layout;
