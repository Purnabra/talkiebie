import React from 'react'
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import AppContext from "../context/AppContext";
//import UrlContext from '../context/UrlContext';
const ProtectedRoute = () => {

    const { url, setUrl, setData } = React.useContext(AppContext);
    //  const hasFetched = React.useRef(false);
    // const location = useLocation();
    const [loading, setLoading] = React.useState(true);
    const [authenticated, setAuthenticated] = React.useState(false);
    const location = useLocation();

    /*setTimeout(() => {
        setUrl(location.pathname);
    }, 0);*/
    // setUrl(location.pathname);

    //console.log(url);

    React.useEffect(() => {


        //   console.log(url);
        fetch(`https://carried-overturn-joystick.ngrok-free.dev/api/user/authenticate`, {
            method: "GET",
            credentials: "include"
        })
            .then((resp) => resp.json())
            .then((data) => {





                setAuthenticated(data.status);
                setLoading(false);
                // setData(data.data);

                /* fetch(`https://carried-overturn-joystick.ngrok-free.dev/api/user/chat`, {
                     method: "GET",
                     credentials: "include"
                 }).then((resp1) => resp1.json()).then((data) => {
 
                     setAuthenticated(data.status);
                     setLoading(false);
                     setData(data.data);
 
                 }).catch(err => {
 
                     setAuthenticated(false);
                     setLoading(false);
                     setData([]);
 
 
                 })*/





            }).catch(err => {
                setAuthenticated(false);
                setLoading(false);
                //  setData([]);
            })
    }, [url])

    //  console.log(url);
    if (loading) {
        return <div>Checking authentication...</div>;
    }
    if (!authenticated) {
        return <Navigate to="/auth" replace />;
    }
    // console.log('hello world')
    //console.log(payloaduser);



    return (

        <Outlet />

    )

}
export default ProtectedRoute