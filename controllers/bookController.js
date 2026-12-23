const books=require('../models/bookModel')

//add book

exports.addBookController=async(req,res)=>{
    console.log("Inside add Book controller");
    //get book details from req body
    const {title,author,imageURL,pages,price,discountPrice,abstract,publisher,isbn,language,category} = req.body
    const uploadImages=req.files.map(item=>item.filename)
    const sellerMail=req.payload
    console.log("title,author,imageURL,pages,price,discountPrice,abstract,publisher,isbn,language,category");
    console.log("uploadImages");
    console.log("sellerMail");
    
    //check book existing
    //if books already exists:send response as denied
    //else:add books to db,send success res to client
}