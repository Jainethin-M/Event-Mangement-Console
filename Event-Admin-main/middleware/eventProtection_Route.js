import Event from "../model/NewEventModel.js";
import mongoose from "mongoose";

const eventProtection = async(req, res, next) => {
    try {
        const {evid} = req.params;
        if(!mongoose.isValidObjectId(evid)){
            return res.status(404).json({error : 'invalid event id'})
        }    
        const event = await Event.findOne({_id : evid})
        if(!event){
            return res.status(404).json({error : 'no event found'})
        } 
        next();
    } catch (err) {
        return res.status(500).json({ error: 'internal server error' });
    }
}

export default eventProtection;
