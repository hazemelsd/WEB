import React from "react";
import Message from "./Message";
import style from './css/forum.module.css';

function ListMessage(props) {
    return (
        <div className={style.listMessages}>
            {props.listMessages.map((message, index) => {
                return (
                    <div key={message._id}>
                        <Message key={index} refreshData={props.refreshData} id={message._id} title={message.title} content={message.content} date={message.date} user={message.userid} replyingTo={message.replyingTo}/>
                    </div>
                );
            })}
        </div>
    );
}

export default ListMessage;
