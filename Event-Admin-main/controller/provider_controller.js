import Event from "../model/NewEventModel.js";
import Participant from "../model/participant_model.js";
import { debugError, debugLog } from '../utils/logger.js';

export const printid = async(req , res) => {
    try {
        const {regno , evid} = req.params;
        const participant = regno.length === 24 ? await Participant.findOne({_id : regno}) : await Participant.findOne({regno : regno})
        
        if(!participant || participant.eventID.toString() !== evid.toString()){
            return res.status(404).json({error : "participant not found"})
        }
        debugLog(participant)

        res.status(200).json(participant)
    } catch (err) {
        debugError(`error at resShow-register-controller : ${err}` );
        res.status(400).json({error : "internal server error"});
    }
}

export const printcertificate = async(req , res) => {
    try {
        const {regno} = req.params;
        const participant = regno.length === 24 ? await Participant.findOne({_id : regno}) : await Participant.findOne({regno : regno})

        
        if(!participant){
            return res.status(404).json({error : "participant not found"})
        }
        debugLog(participant)

        res.status(200).json({participated : participant.participated})
    } catch (err) {
        debugError(`error at resShow-register-controller : ${err}` );
        res.status(400).json({error : "internal server error"});
    }
}

export const getEvent = async(req , res) => {
    try {
        return res.json({event : req?.event || 'not found'})
    } catch (err) {
        debugError(`error at getevent-register-controller : ${err}` );
        res.status(400).json({error : "internal server error"});
    }
}