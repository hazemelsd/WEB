import React, { useState, useEffect } from 'react';
import styles from "./css/Login.module.css"

function PasswordCheck(props) {
    const [isError, setIsError] = useState(false);

    useEffect(() => {
        if (props.confirmpassword !== '' && props.password !== props.confirmpassword) {
            setIsError(true);
        } else {
            setIsError(false);
        }
    }, [props.password, props.confirmpassword]);

    return (
        <>
            <input className={styles.myLabel} type="password"  value={props.password} placeholder="Password" onChange={(e) => props.setPassword(e.target.value)} />
            <input className={styles.myLabel} type="password"  value={props.confirmpassword} placeholder="Confirm Password" onChange={(e) => props.setConfirmPassword(e.target.value)} />
            {isError && <div className="error">Passwords do not match</div>}
        </>
    );
}

export default PasswordCheck;
