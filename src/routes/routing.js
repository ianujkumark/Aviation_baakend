// import all required modules
const express = require('express')
const router = express.Router()
const userService = require('../service/users.js')
const flightBooking=require('../model/flightBooking.js')

//implement routing as per the given requirement

router.get('/getAllBookings', async (req,res,next)=>{
    try{
        const data = await userService.getAllBookings()
        res.json(data)
    }
    catch(err){
        next(err)
    }
})

router.post('/bookFlight',async (req,res,next)=>{
    try{
        const data = new flightBooking(req.body)
        const bookingId=await userService.bookFlight(data)
        res.status=201
        res.json({message: `Flight booking is successful with booking Id: ${bookingId}`})
    }
    catch(err){
        next(err)
    }
})

router.put('/updateBooking/:bookingId',async (req,res,next)=>{
    try{
        const id= parseInt(req.params.bookingId)
        const noOfTickets=parseInt(req.body.noOfTickets)
        const fliObj=await userService.updateBooking(id,noOfTickets)
        res.json(`Booking successfully updated!! updated flight details ${fliObj}`)
    }
    catch(err)
    {
        next(err)
    }
})

router.get('/customerBookings/:customerId/:flightId', async (req, res, next) => {
    try {
        const { customerId, flightId } = req.params;
        const data = await userService.customerBookingsByFlight(customerId, flightId);
        res.status(200).json(data);
    } catch (err) {
        next(err);
    }
});

router.get('/bookingsByFlight/:flightId',async (req,res,next)=>{
    try{
        const {flightId} = req.params
        const bookings= await userService.getbookingsByFlightId(flightId)
        res.json(bookings)
    }
    catch(err){
        next(err)
    }
})


// export routing as module

module.exports = router