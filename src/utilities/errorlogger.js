//Import required modules
const fs=require('fs')

//Implement errorLogger function as per the requirement
let errorLogger =  (err,req,res,next)=> {
    const timeStamp = new Date().toISOString();
    const message=`${timeStamp} - ${err.stack || err}\n\n`
    fs.appendFile('ErrorLogger.txt',message,(err)=>{
        if(err) console.log('Failed in logging error')
    })
    const status=err.status || 500
    res.status=status
    res.json({message:err.message})
}

module.exports = errorLogger;