/* eslint-disable react/no-unescaped-entities */
import {Link,useNavigate} from 'react-router-dom'
import { useRef,useEffect,useContext } from 'react';
import styles from "./css/Login.module.css"
import rgbStyle from "./css/RGB.module.css"
import {CurrentUserContext} from './App'
import axios from 'axios';
import {toast} from 'react-hot-toast'
function Login(props) {
    axios.defaults.withCredentials = true
    const {currentUser,setCurrentUser} = useContext(CurrentUserContext)
    let navigate = useNavigate();

    async function checkSession(){
        try{
            const response = await axios.get('http://localhost:4000/api/session')
            let userid = response.data.userid
            const user = await axios.get(`http://localhost:4000/api/user/${userid}`)
            setCurrentUser(user.data)
            props.setIsConnected(true)
            toast.success("You are already connected")
            navigate('/home')
        }
        catch(error){
            setCurrentUser(null)
            props.setIsConnected(false)
        }
    }
    useEffect( ()=> {
        document.title = "Login"
        checkSession()
    },[])


    const usernameRef = useRef();
    const passwordRef = useRef();


    
    async function handleLogin( event) {
        event.preventDefault()
        if(usernameRef.current.value === "" || passwordRef.current.value === ""){
            toast.error("Please fill all the fields")
            return
        }
        toast.promise(
            axios.post('http://localhost:4000/api/user/login',{login:usernameRef.current.value,password:passwordRef.current.value}),
            {
                loading: 'Logging in...',
                success: (response) => {
                    setCurrentUser(response.data)
                    props.setIsConnected(true)
                    navigate('/home')
                    return 'Login successful'
                },
                error: (error) => {
                    props.setIsConnected(false)

                    return error.response.data.message
                }
            }
        )
    }
    function cancelChange() {
        usernameRef.current.value = ""
        passwordRef.current.value = ""
    }

    return (
    <>
    <main className={styles.center}>
        <div className={rgbStyle.rgb}>
            <div className={styles.mainsectionlogin}>
                <h1>Connexion</h1>
                <form className={styles.form}>
                    <input type="text" ref={usernameRef} placeholder="Username" className={styles.myLabel}/>
                    <input type="password" ref={passwordRef} placeholder="Password"  className={styles.myLabel}/>
                    <div className={styles.butespace}>
                        <button type="submit"  className={rgbStyle.button85}onClick={handleLogin}>Login</button>
                        <button type="button"  className={rgbStyle.button85} onClick={cancelChange}>Cancel</button>
                    </div>
                    <Link to="/signup" className={styles.customlink}>Don't have an account ? Sign up here</Link>
                </form>
            </div>
        </div>
    </main>
    </>
    )
}

export default Login