import { Dialog } from '@headlessui/react';
import style from './css/deleteMessage.module.css';
import { toast } from 'react-hot-toast';
import axios from 'axios';

function DeleteMessage(props) {
    axios.defaults.withCredentials = true;

    function deleteMessage(messageId) {
        axios.delete(`http://localhost:4000/api/messages/${messageId}`)
        .then(() => {
            toast.success("Message deleted");
            props.refreshData();
            props.setIsOpen(false);
        })
        .catch((error) => {
            console.log(error);
            toast.error("Error while deleting message");
        });
    }

    return (
        <Dialog as="div" className={style.deleteMessageModal} open={props.isOpen} onClose={props.setIsOpen}>
            <div className={style.deleteMessageModalBox}>
                <Dialog.Title as="h3" className={style.title}>
                    Delete message
                </Dialog.Title>
                <Dialog.Description as="p" className={style.content}>
                    Are you sure you want to delete this message?
                </Dialog.Description>
                <div className={style.buttons}>
                    <button className={style.buttonRemove} onClick={() => deleteMessage(props.id)}>Delete</button>
                    <button className={style.buttonCancel} onClick={() => props.setIsOpen(false)}>Cancel</button>
                </div>
            </div>
        </Dialog>
    );
}

export default DeleteMessage;
