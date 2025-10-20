const dbModel = require('../utilities/connection');

const flightBookingDb = {}
    //Do not modify or remove this method
flightBookingDb.generateId = async() => {
    let model = await dbModel.getFlightCollection();
    let ids = await model.distinct("bookings.bookingId");
    let bId = Math.max(...ids);
    return bId + 1;
}

flightBookingDb.checkCustomer = async(customerId) => {
    //fetch the customer object for the given customer Id
    const conn = await dbModel.getCustomerCollection()
    const data = await conn.findOne({customerId:customerId})
    console.log(data)
    return data ? data : null
}

flightBookingDb.checkBooking = async(bookingId) => {
    // fetch flight object which has the booking with the given bookingId
    const conn= await dbModel.getFlightCollection()
    const details= await conn.findOne({'bookings.bookingId':bookingId})
    return details || null
}

flightBookingDb.checkAvailability = async(flightId) => {
    // fetch the flight object for the given flight Id
    const model = await dbModel.getFlightCollection()
    const booking = await model.findOne({flightId:flightId})
    return booking?booking:null
}

flightBookingDb.updateCustomerWallet = async(customerId, bookingCost) => {
    // update customer wallet by reducing the bookingCost with the wallet amount for the given customerId
    const conn =await dbModel.getCustomerCollection()
     const wallet = await conn.updateOne({customerId:customerId},{
            $inc:{walletAmount:-bookingCost}
        })
        return wallet.nModified > 0 ? true : false
}

flightBookingDb.bookFlight = async(flightBooking) => {
    // book a flight ticket
    const conn = await dbModel.getFlightCollection()
    const uId=await flightBookingDb.generateId()
    const data =await conn.findOne({flightId:flightBooking.flightId})
    console.log("in model")
    if(!data)
    {
         const err = new Error('Booking failed')
                err.status= 500
                throw err
    }
    const bcost= data.fare * flightBooking.noOfTickets
    const newBooking = {
  bookingId: uId,
  customerId: flightBooking.customerId,
  noOfTickets: flightBooking.noOfTickets,
  bookingCost: bcost
}
        console.log(flightBooking.flightId)
        const updateSeat = await conn.updateOne({flightId:flightBooking.flightId},{
            $push: {bookings: newBooking},
            $inc:{availableSeats:-flightBooking.noOfTickets}
        })
        console.log("Ak")
        console.log(updateSeat.nModified)
        if(updateSeat.nModified > 0)
        {
            const customerWallet =await flightBookingDb.updateCustomerWallet(flightBooking.customerId,flightBooking.bookingCost)
            console.log('wal')
            console.log(customerWallet)
            if(customerWallet)
            {
                return uId
            }
            else{
                const err = new Error('Wallet not updated')
                err.status= 502
                throw err
            }
        }
        else{
            const err = new Error('Seats not updated')
                err.status= 502
                throw err
        }
}

flightBookingDb.getAllBookings = async() => {
        const connect = await dbModel.getFlightCollection()
        const data =await connect.find({},{_id:0})
        return data.length>0 ? data : null
}

flightBookingDb.customerBookingsByFlight = async(customerId, flightId) => {
    // get all customer bookings done for a flight
    const conn= await dbModel.getFlightCollection()
    const flight= await conn.findOne({flightId})
    if(!flight || !flight.bookings) return null
    
    flight.bookings = flight.bookings.filter(b => b.customerId === customerId);

    return flight.bookings.length > 0 ? flight : null;
}

flightBookingDb.getbookingsByFlightId = async(flightId) => {
    // get all the bookings done for the given flightId
    const conn=await dbModel.getFlightCollection()
//     let bookings= await conn.aggregate([
//   {
//     $match: { flightId: "IND-101" }
//   },
//   {
//     $unwind: "$bookings"
//   },
//   {
//     $project: {
//       _id: 0,
//       customerId: "$bookings.customerId",
//       bookingId: "$bookings.bookingId",
//       noOfTickets: "$bookings.noOfTickets",
//       bookingCost: "$bookings.bookingCost"
//     }
//   }
// ])

    let bookings= await conn.findOne({flightId},{_id:0, 'bookings.customerId':1,'bookings.bookingId':1,'bookings.noOfTickets':1, 'bookings.bookingCost':1 })
    return bookings || null
}

// flightBookingDb.updateBooking = (bookingId, noOfTickets) => {
//     // update no of tickets for the given bookingId

// }

flightBookingDb.updateBooking = async (bookingId, noOfTickets) => {
  const conn = await dbModel.getFlightCollection();

  // 1️⃣ Find flight containing this booking
  const flight = await conn.findOne({ 'bookings.bookingId': Number(bookingId) });
  if (!flight) return null;

  // 2️⃣ Find the booking object
  const bookingIndex = flight.bookings.findIndex(b => b.bookingId === Number(bookingId));
  if (bookingIndex === -1) return null;

  const booking = flight.bookings[bookingIndex];

  // 3️⃣ Calculate additional cost
  const additionalCost = flight.fare * Number(noOfTickets);

  // 4️⃣ Update booking: increase noOfTickets and bookingCost
  flight.bookings[bookingIndex].noOfTickets += Number(noOfTickets);
  flight.bookings[bookingIndex].bookingCost += additionalCost;

  // 5️⃣ Reduce available seats
  flight.availableSeats -= Number(noOfTickets);

  // 6️⃣ Update the flight in DB
  const res = await conn.updateOne(
    { flightId: flight.flightId },
    {
      $set: {
        bookings: flight.bookings,
        availableSeats: flight.availableSeats
      }
    }
  );

  if (res.modifiedCount === 0) return null;

  // 7️⃣ Update customer wallet
  const customerRes = await flightBookingDb.updateCustomerWallet(booking.customerId, additionalCost);
  if (!customerRes) return null;

  // 8️⃣ Return updated flight
  return await flightBookingDb.checkAvailability(flight.flightId);
};



module.exports = flightBookingDb;