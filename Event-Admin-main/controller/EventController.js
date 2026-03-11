import Event from "../model/NewEventModel.js";
import { debugError, debugLog } from '../utils/logger.js';
import {
    isStrongPassword,
    normalizeText,
    sanitizeCoordinatorList,
    sanitizeSubEventList,
} from '../utils/security.js';
import bcrypt from 'bcryptjs';

export const createEvent = async(req , res) => {
    try {
        const eventName = normalizeText(req.body?.eventName || "");
        const eventDetails = normalizeText(req.body?.eventDetails || "");
        const eventDate = req.body?.eventDate;
        const expectedParticipantCount = Number(req.body?.expectedParticipantCount || 0);
        const eventCoordinators = sanitizeCoordinatorList(req.body?.eventCoordinators);
        const eventFor = normalizeText(req.body?.eventFor || "");
        const subEvents = sanitizeSubEventList(req.body?.subEvents);
        const managerPassword = req.body?.managerPassword || "";
        const createdBy = req.AdminUser._id;

        if(!eventName || !eventDetails){
            return res.status(400).json({error : 'need all infos'})
        }
        if (Number.isNaN(expectedParticipantCount) || expectedParticipantCount < 0) {
            return res.status(400).json({ error: 'invalid participant count' });
        }
        if (!eventDate || Number.isNaN(new Date(eventDate).getTime())) {
            return res.status(400).json({ error: 'invalid event date' });
        }
        if (!isStrongPassword(managerPassword)) {
            return res.status(400).json({ error: 'event password must include uppercase, lowercase and number' });
        }

    const salt = await bcrypt.genSalt(5);
    const encryptedManagerPassword = await bcrypt.hash(managerPassword, salt);

    const event = new Event({
        eventName ,
        eventDetails ,
        eventDate : new Date(eventDate) ,
        expectedParticipantCount ,
        eventCoordinators,
        eventFor ,
        subEvents,
        createdBy,
        managerPassword: encryptedManagerPassword,
    })

    if(event){
        await event.save();
        debugLog(event)
        return res.status(200).json({message : 'event created'})
    }

    return res.status(400).json({error : 'data not enough'})


    } catch (err) {
        debugError('error in eventController createEvent : ',err)
        return res.status(500).json({error : 'internal server error'})
    }
}
export const deleteEvent = async(req , res) => {
    try {
        const {evid} = req.params;
        const event = await Event.findOne({_id : evid})
        if(!event){
            return res.status(404).json({error : 'no event found'})
        }
        debugLog(event.createdBy.toString() ,'\n', req.AdminUser._id.toString())
        if(event.createdBy.toString() !== req.AdminUser._id.toString()){
            return res.status(400).json({error : 'illegal to delete'})
        }

        await Event.findByIdAndDelete({_id : evid})
                         

        return res.status(200).json({message : `${event.eventName} deleted`})

    } catch (err) {
        debugError('error in eventController deleteEvent : ',err)
        return res.status(500).json({error : 'internal server error'})
    }
}
export const getEvent = async(req , res) => {
    try {
        const {evid} = req.params;
        const event = await Event.findOne({_id : evid})
        if(!event){
            return res.status(404).json({error : 'no event found'})
        }
    
        return res.status(200).json({event})
        
    } catch (err) {
        debugError('error in eventController getEvent : ',err)
        return res.status(500).json({error : 'internal server error'})
    }
}
export const verifyEventAccess = async (req, res) => {
    try {
        const { evid } = req.params;
        const password = req.body?.password || "";

        if (!password) {
            return res.status(400).json({ error: 'password required' });
        }

        const event = await Event.findOne({ _id: evid }).select('+managerPassword');
        if (!event) {
            return res.status(404).json({ error: 'no event found' });
        }

        const matches = await bcrypt.compare(password, event.managerPassword || "");
        if (!matches) {
            return res.status(401).json({ error: 'invalid password' });
        }

        return res.status(200).json({ message: 'access granted' });
    } catch (err) {
        debugError('error in eventController verifyEventAccess : ', err)
        return res.status(500).json({ error: 'internal server error' })
    }
}
export const getAllEvents = async(req , res) => {
    try {
        
        const event = await Event.find().sort({createdAt : 1}).populate({
            path : 'createdBy',
            select : 'username'
        })

        if(!event){
            return res.status(404).json({error : 'no event found'})
        }else if(event.length ===0){
            return res.status(200).json([])
        }
    
        return res.status(200).json(event)
        
    } catch (err) {
        debugError('error in eventController getallEvent : ',err)
        return res.status(500).json({error : 'internal server error'})
    }
}
