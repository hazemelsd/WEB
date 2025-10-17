import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import style from './css/forum.module.css';
import Header from './Header';
import ListMessage from './ListMessage';
import NewMessage from './NewMessage';
import axios from 'axios';
import { useContext } from 'react';
import { CurrentUserContext } from './App';
import { toast } from 'react-hot-toast';

function ForumPage(props) {
    axios.defaults.withCredentials = true;
    const [loading, setLoading] = useState(true);
    const { currentUser, setCurrentUser } = useContext(CurrentUserContext);
    const [isOpenNewMessage, setIsOpenNewMessage] = useState(false);
    const [allMessages, setAllMessages] = useState([]);
    const [listMessages, setListMessages] = useState([]);
    const [forumid, setForumid] = useState(1);
    const navigate = useNavigate();

    useEffect(() => {
        if (forumid === 1) {
            setListMessages(allMessages.filter((message) => message.forumId == 1 && message.replyingTo == null));
        } else {
            setListMessages(allMessages.filter((message) => message.forumId == 2 && message.replyingTo == null));
        }
    }, [forumid, allMessages]);

    async function fetchData() {
        try {
            const response = await axios.get('http://localhost:4000/api/session');
            let userid = response.data.userid;
            const user = await axios.get(`http://localhost:4000/api/user/${userid}`);
            const messages = await axios.get(`http://localhost:4000/api/messages`);
            setAllMessages(messages.data);
            setListMessages(messages.data.filter((message) => message.forumId == 1 && message.replyingTo == null));
            setCurrentUser(user.data);
            props.setIsConnected(true);
            setLoading(false);
        } catch (error) {
            setCurrentUser({});
            props.setIsConnected(false);
            if (error.response.status === 401) {
                toast.error("You are not connected", { duration: 2000 });
            } else {
                toast.error("An error occurred", { duration: 2000 });
            }
            navigate('/login');
        }
    }

    useEffect(() => {
        document.title = "Organiz'Asso";
        fetchData();
    }, []);

    if (!loading) {
        return (
            <>
                <Header setIsConnected={props.setIsConnected}/>
                <main className={style.body}>
                    <div className={style.main}>
                        {currentUser.role === "admin" && (
                            <div className={style.forumSelector}>
                                <div className={forumid === 1 ? style.active : style.inactive} onClick={() => { setForumid(1) }}>Public Forum</div>
                                <div className={forumid === 2 ? style.active : style.inactive} onClick={() => { setForumid(2) }}>Private Forum</div>
                            </div>
                        )}
                        <div className={style.welcome + ' ' + (forumid === 2 ? style.private : null)}>
                            <h1>Welcome to the {currentUser.role === "admin" ? (forumid === 1 ? "public" : "private") : null} forum</h1>

                        </div>
                        <ListMessage listMessages={listMessages} refreshData={fetchData}/>
                        <div className="newMessageContainer">
                            <button className="newMessageButton" onClick={() => { setIsOpenNewMessage(!isOpenNewMessage) }}>+</button>
                        </div>
                        <NewMessage isOpen={isOpenNewMessage} setIsOpen={setIsOpenNewMessage} refreshData={fetchData} forumid={forumid} setIsConnected={props.setIsConnected}/>
                    </div>
                </main>
            </>
        );
    }
}

export default ForumPage;
