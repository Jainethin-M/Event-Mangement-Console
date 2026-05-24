import Participant from "../model/participant_model.js";
import { sendMail } from "../utils/EmailSender.js";
import { debugLog, debugError } from '../utils/logger.js';
import {
    isValidEmail,
    isValidPhone,
    normalizeEmail,
    normalizeIdentifier,
    normalizeText,
} from '../utils/security.js';


export const register = async (req , res) => {
    try {
        const name = normalizeText(req.body?.name || "");
        const email = normalizeEmail(req.body?.email || "");
        const college = normalizeText(req.body?.college || "");
        const gender = normalizeText(req.body?.gender || "").toUpperCase();
        const regno = normalizeIdentifier(req.body?.regno || "");
        const phone = normalizeText(req.body?.phone || "");
        const department = normalizeText(req.body?.department || "");
        const eventName = normalizeText(req.body?.eventName || "");
        const {evid} = req.params;
        
        debugLog(name,email,college,gender,regno,phone,department,eventName,evid)
        if(!name || !college || !department){
            return res.status(400).json({ error: 'missing required fields' });
        }
        if(!['M', 'F', 'O'].includes(gender)){
            return res.status(400).json({ error: 'invalid gender value' });
        }
        

        //validating the email 
        if(!isValidEmail(email)){
            return res.status(400).json({error : "invalid email format"})
        }

        //check for existing participant
        const existingEmail = await Participant.findOne({email, eventID : evid })
        debugLog('Existing email check result:', existingEmail, 'for eventID:', evid);

        if(existingEmail){
            return res.status(409).json({error : "email already exists"})
        }
        if(regno){
            const existingRegno = await Participant.findOne({regno, eventID : evid })
            if(existingRegno){
                return res.status(409).json({error : "regno already exists"})
            }
        }
        if(req.body?.regno && !regno){
            return res.status(400).json({ error: 'invalid register number' });
        }

        if(!isValidPhone(phone)){
            return res.status(400).json({error : "invalid phone number"})
        }


        // creating new Participant
        const newParticipant = new Participant({
            name : name,
            email : email,
            college : college,
            phone : phone,
            gender : gender,
            regno : regno,
            eventID : evid,
            department : department
            
            
        })

        // saving the details of new Participant
        if(newParticipant){
            
            await newParticipant.save();
            if(process.env.SEND_MAIL !== 'false'){
                debugLog('sending mail to ', newParticipant.email);
                const htmlTemplate = `
                    <h1>Welcome to ${eventName}</h1>
                    <p>We're excited to have you!</p>
                    <p>Please Present your QR code to enter</p>
                    <span>Registration Number QR Code:</span>
                    <br/>
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${newParticipant.regno}" alt=${newParticipant.regno} />
                    <br/>
                    <span>Participant ID QR Code:</span>
                    <br/>
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${newParticipant._id}" alt=${newParticipant._id} />`;

                await  sendMail(newParticipant.email, `Registered to ${eventName}`, 'You have been registered to the event', '', htmlTemplate)
                        .then(() => {
                            debugLog('Email sent successfully!')
                        })
                        .catch(err => {
                            debugError('Failed to send email:', err)
                        });
            }
              
            res.status(200).json({
                _id : newParticipant.id,
                name : newParticipant.name,
                gender : newParticipant.gender,
                email : newParticipant.email,
                regno : newParticipant.regno,
            })
            

        }else {
            res.status(404).json({error : "invalid Participant Data"})
        }
        
    } catch (err) {
        debugError(`error at register-register-controller : ${err}` )
        res.status(500).json({error : "internal server error"})
    }
}
export const regShow = async (req , res) => {
    try {
        const {regno , evid} = req.params;

        
        const participant = regno.length === 24 ? await Participant.findOne({_id : regno}) : await Participant.findOne({regno : regno})

        
        if(!participant || participant.eventID.toString() !== evid.toString()){
            return res.status(404).json({error : "participant not found"})
        }
        debugLog(participant)

        res.status(200).json({
            _id : participant.id,
            name : participant.name,
            college : participant.college,
            email : participant.email,
            regno : participant.regno,
            phone : participant.phone
        })
    } catch (err) {
        debugError(`error at resShow-register-controller : ${err}` );
        res.status(500).json({error : "internal server error"});
    }
}
