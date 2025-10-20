//import required modules
const validate = require('../utilities/validator.js')

const usersModel = require('../model/users.js')

let fBookingService = {}


fBookingService.bookFlight = async(flightBooking) => {
    validate.validateFlightId(flightBooking.flightId)
    const customerDetails= await usersModel.checkCustomer(flightBooking.customerId)
    if(customerDetails === null)
    {
        const err = new Error('Customer not registered. Register to proceed')
        err.status=404
        throw err
    }
    const avilable= await usersModel.checkAvailability(flightBooking.flightId)
    console.log(avilable)
    if(!avilable)
    {
        const err = new Error('Flight Unavailable')
        err.status=404
        throw err
    }
    if(avilable.status === 'Cancelled')
    {
        const err = new Error(`Sorry for the Inconvinience... ${flightBooking.flightId} is cancelled!!`)
        err.status=400
        throw err
    }
    if(avilable.availableSeats === 0)
    {
        const err = new Error(`Flight ${flightBooking.flightId} is already full!!`)
        err.status=400
        throw err
    }
    const required=flightBooking.noOfTickets
    const seat=avilable.availableSeats
    if(required>seat)
    {
        // const diff=required-seat
        const err = new Error(`Flight almost Full... Only ${seat} left!!`)
        err.status=406
        throw err
    }
    console.log(avilable.fare)
    console.log(required)
    const cost= Number(required * avilable.fare)
    console.log(cost)
    if(cost > customerDetails.walletAmount)
    {
        const diff=cost - Number(customerDetails.walletAmount)
        console.log(diff)
        const err = new Error(`Insufficient Wallet Amount. Add more Rs. ${diff} to continue booking`)
        err.status=406
        throw err
    }
    flightBooking.bookingCost = cost
    const bookid= await usersModel.bookFlight(flightBooking)
    return bookid
}

fBookingService.getAllBookings = async() => {
        const data = await usersModel.getAllBookings()
        if(data)
        {
            return data
        }
        const err= new Error('No Bookings is found in any flight')
        err.status=404
        throw err
}

fBookingService.customerBookingsByFlight = async(customerId, flightId) => {
    const custDetail= await usersModel.checkCustomer(customerId)
    if(!custDetail)
    {
        const err= new Error('Customer not found')
        err.status= 404
        throw err
    }
    const fliDetails= await usersModel.checkAvailability(flightId)
    if(!fliDetails)
    {
        const err= new Error('Flight detail not found')
        err.status= 404
        throw err
    }
    const destailCusFligth= await usersModel.customerBookingsByFlight(customerId,flightId)
    if(!destailCusFligth)
    {
        const err= new Error(`No Bookings found for ${customerId} in ${flightId}`)
        err.status= 404
        throw err
    }
    return Array.isArray(destailCusFligth) ? destailCusFligth : [destailCusFligth];

}

fBookingService.getbookingsByFlightId = async(flightId) => {
    const bookings= await usersModel.getbookingsByFlightId(flightId)
    if(!bookings)
    {
        const err= new Error(`No Bookings found in ${flightId}`)
        err.status= 404
        throw err
    }
    return bookings
}

// fBookingService.updateBooking = async(bookingId, noOfTickets) => {
//     const fliObj= await usersModel.checkBooking(bookingId)
//     if(!fliObj)
//     {
//         const err=new Error(`No Bookings with bookingId ${bookingId}`)
//         err.status= 406
//         throw err
//     }
//     if(fliObj.status==='Cancelled')
//     {
//         const err=new Error(`Sorry for the Inconvenience... ${fliObj.flightId} has been cancelled!!`)
//         err.status= 406
//         throw err
//     }
//     if(fliObj.availableSeats===0)
//     {
//         const err=new Error(`Flight is already Full. Can't Book more tickets`)
//         err.status= 406
//         throw err
//     }
//     if(fliObj.availableSeats<noOfTickets)
//     {
//         const err=new Error(`Flight almost Full. Only ${fliObj.availableSeats} seat left`)
//         err.status= 406
//         throw err
//     }
//     const custDetail= await usersModel.checkCustomer()
//     if(custDetail.walletAmount < (fliObj.fare*noOfTickets))
//     {
//         const diff= fliObj.fare * noOfTickets - custDetail.walletAmount
//         const err=new Error(`Insufficient Wallet Amount. Add more Rs. ${diff} to continue booking`)
//         err.status= 406
//         throw err
//     }
//     const newFligthDetails= await usersModel.updateBooking(bookingId,noOfTickets)
//     if(!newFligthDetails){
//         const err=new Error(`update failed`)
//         err.status= 502
//         throw err
//     }
//     return newFligthDetails
// }

// fBookingService.updateBooking = async (bookingId, noOfTickets) => {
//   // 1️⃣ Get flight object that has this booking
//   const flightObj = await usersModel.checkBooking(bookingId);
//   if (!flightObj) {
//     const err = new Error(`No Bookings with bookingId ${bookingId}`);
//     err.status = 406;
//     throw err;
//   }

//   // 2️⃣ Check flight status
//   if (flightObj.status === "Cancelled") {
//     const err = new Error(`Sorry for the Inconvenience... ${flightObj.flightId} has been cancelled!!`);
//     err.status = 406;
//     throw err;
//   }

//   // 3️⃣ Check seats availability
//   if (flightObj.availableSeats === 0) {
//     const err = new Error(`Flight is already Full. Can't Book more tickets`);
//     err.status = 406;
//     throw err;
//   }

//   if (flightObj.availableSeats < noOfTickets) {
//     const err = new Error(`Flight almost Full. Only ${flightObj.availableSeats} seat left`);
//     err.status = 406;
//     throw err;
//   }

//   // 4️⃣ Get booking and customer
//   const booking = flightObj.bookings.find(b => b.bookingId === bookingId);
//   const customer = await usersModel.checkCustomer(booking.customerId);

//   // 5️⃣ Check wallet
//   const extraCost = flightObj.fare * Number(noOfTickets);
//   if (customer.walletAmount < extraCost) {
//     const diff = extraCost - customer.walletAmount;
//     const err = new Error(`Insufficient Wallet Amount. Add more Rs. ${diff} to continue booking`);
//     err.status = 406;
//     throw err;
//   }

//   // 6️⃣ Update booking in DB
//   const updatedFlight = await usersModel.updateBooking(bookingId, noOfTickets);
//   if (!updatedFlight) {
//     const err = new Error(`update failed`);
//     err.status = 502;
//     throw err;
//   }

//   return updatedFlight;
// };

fBookingService.updateBooking = async (bookingId, noOfTickets) => {
  // 1️⃣ Check if flight contains this booking
  const flightObj = await usersModel.checkBooking(bookingId);
  if (!flightObj) {
    const err = new Error(`No Bookings with bookingId ${bookingId}`);
    err.status = 406;
    throw err;
  }

  // 2️⃣ Find the specific booking
  console.log(bookingId)
  const booking = flightObj.bookings.find(b => Number(b.bookingId) === Number(bookingId));
  console.log(booking)
  if (!booking) {
    const err = new Error(`Booking not found inside flight ${flightObj.flightId}`);
    err.status = 404;
    throw err;
  }

  // 3️⃣ Check flight status
  if (flightObj.status === "Cancelled") {
    const err = new Error(`Sorry for the Inconvenience... ${flightObj.flightId} has been cancelled!!`);
    err.status = 406;
    throw err;
  }

  // 4️⃣ Check seat availability
  const availableSeats = Number(flightObj.availableSeats);
  const requiredSeats = Number(noOfTickets);

  if (availableSeats === 0) {
    const err = new Error(`Flight is already Full. Can't Book more tickets`);
    err.status = 406;
    throw err;
  }

  if (availableSeats < requiredSeats) {
    const err = new Error(`Flight almost Full. Only ${availableSeats} seat left`);
    err.status = 406;
    throw err;
  }

  // 5️⃣ Get customer details
  const customer = await usersModel.checkCustomer(booking.customerId);
  if (!customer) {
    const err = new Error(`Customer not found for booking ${bookingId}`);
    err.status = 404;
    throw err;
  }

  // 6️⃣ Check wallet balance
  const fare = Number(flightObj.fare);
  const additionalCost = fare * requiredSeats;

  if (customer.walletAmount < additionalCost) {
    const diff = additionalCost - customer.walletAmount;
    const err = new Error(`Insufficient Wallet Amount. Add more Rs. ${diff} to continue booking`);
    err.status = 406;
    throw err;
  }

  // 7️⃣ Update booking in the database
  const updatedFlight = await usersModel.updateBooking(bookingId, requiredSeats);
  if (!updatedFlight) {
    const err = new Error(`update failed`);
    err.status = 502;
    throw err;
  }

  // 8️⃣ Return updated flight details
  return updatedFlight;
};


module.exports = fBookingService;