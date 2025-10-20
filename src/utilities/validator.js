let Validator = {};

Validator.validateFlightId = function (flightId) {
   // validate the flightId 
   const regx = /^IND-[1-9]\d{2}$/
   if(!regx.test(flightId))
   {
    const err=new Error('Error in flight Id')
    err.status=404
    throw err
   }
}


Validator.validateBookingId = function (bookingId) {
    // validate the bookingId
    const regx= /^\d{4}$/
    if(!regx.test(bookingId))
    {
        const err= new Error('Error in booking Id')
        err.status=404
        throw err
    }
}

module.exports = Validator;