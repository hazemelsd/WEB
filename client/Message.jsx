import React, { useState, useEffect, useRef, useContext } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import style from './css/message.module.css';
import { faReply, faPaperPlane, faTrash } from '@fortawesome/free-solid-svg-icons';
import { Link, useNavigate } from "react-router-dom";
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { formatDistance } from "date-fns";
import { CurrentUserContext } from "./App";
import DeleteMessage from "./DeleteMessage";

function Message(props) {
    axios.defaults.withCredentials = true;
    const { currentUser, setCurrentUser } = useContext(CurrentUserContext);
    const [loading, setLoading] = useState(true);
    const [userRep, setUserRep] = useState();
    const [reply, setReply] = useState(false);
    const [messageOwner, setMessageOwner] = useState();
    const [nbReplies, setNbReplies] = useState(0);
    const [isOpenDelete, setIsOpenDelete] = useState(false);
    const replyContentRef = useRef();
    const navigate = useNavigate();

    async function fetchData() {
        try {
            const userResponse = await axios.get('http://localhost:4000/api/user/' + props.user);
            setMessageOwner(userResponse.data);
            const repliesResponse = await axios.get('http://localhost:4000/api/messages/nbreplies/' + props.id);
            setNbReplies(repliesResponse.data);
            if (props.replyingTo) {
                const userRepResponse = await axios.get('http://localhost:4000/api/messages/userReplyingToMessage/' + props.replyingTo);
                const userid = userRepResponse.data;
                const userRepResponseData = await axios.get('http://localhost:4000/api/user/' + userid);
                setUserRep(userRepResponseData.data);
            }
            setLoading(false);
        } catch (error) {
            console.log(error);
        }
    }

    async function handleReply(messageId) {
        if (replyContentRef.current.value === "") {
            toast.error("You cannot send an empty reply");
            return;
        }
        try {
            const messageResponse = await axios.get('http://localhost:4000/api/messages/' + messageId);
            const forumId = messageResponse.data.forumId;
            await axios.post('http://localhost:4000/api/message', {
                title: null,
                content: replyContentRef.current.value,
                forumid: forumId,
                replyingTo: messageId,
                date: new Date().toISOString(),
                userid: currentUser._id
            });
            toast.success("Reply sent");
            setReply(false);
            replyContentRef.current.value = "";
        } catch (error) {
            console.log(error);
            toast.error("Reply not sent");
        }
        fetchData();
    }

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        fetchData();
    }, [props.user, props.replyingTo, props.id]);

    if (!loading) {
        return (
            <div className={style.message}>
                <div className={style.messageUserDate}>
                    <div className={style.messageUser} onClick={() => navigate(`/profile/${messageOwner._id}`)}>
                        <img src={`https://ui-avatars.com/api/?name=${messageOwner.login}&background=000&color=fff`} alt="user" />
                        <h4>@{messageOwner.login}</h4>
                    </div>
                    <div className={style.messageDate}>
                        <h4>{formatDistance(new Date(props.date), new Date(), { addSuffix: true })}</h4>
                    </div>
                </div>
                {!props.replyingTo && (
                    <div className={style.messageTitle}>
                        <h3>{props.title}</h3>
                    </div>
                )}
                {props.replyingTo && (
                    <div className={style.messageReply}>
                        <p className={style.replyingTo}>replying to <span onClick={() => navigate(`/profile/${userRep._id}`)}>@{userRep.login}</span></p>
                    </div>
                )}
                <div className={style.messageContent}>
                    <p>{props.content}</p>
                </div>
                <div className={style.messageActions}>
                    <div className={style.inline}>
                        <button className={style.replyButton} onClick={() => setReply(!reply)}><FontAwesomeIcon icon={faReply} size='sm' />Reply</button>
                        {(currentUser._id === props.user || currentUser.role === "admin") && <button className={style.deleteButton} onClick={() => setIsOpenDelete(true)}> <FontAwesomeIcon icon={faTrash} size='sm' /></button>}
                    </div>
                    <Link to={`/message/${props.id}`} className={style.seeAllReplies}>{nbReplies > 0 ? `See all ${nbReplies} replies` : "No replies yet"}</Link>
                </div>
                {reply &&
                    <div className={style.reply}>
                        <textarea className={style.replyContent} ref={replyContentRef} placeholder="Reply to this message"></textarea>
                        <button onClick={() => handleReply(props.id)} className={style.sendButton}> <FontAwesomeIcon icon={faPaperPlane} size='sm' />Send</button>
                    </div>}
                <DeleteMessage id={props.id} isOpen={isOpenDelete} setIsOpen={setIsOpenDelete} refreshData={props.refreshData} />
            </div>
        );
    }
}

export default Message;
