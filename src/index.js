const path=require('path')
const http=require('http')
const express=require('express')
const socketio=require('socket.io')
const {Filter}=require('bad-words')
const {generateMessage,generateLocationMessage}=require('./utils/messages')
const {addUser,removeUser,getUser,getUsersinRoom}=require('./utils/users')

const app=express()

const server=http.createServer(app)
const io=socketio(server)
const PORT=process.env.PORT||3000

app.use(express.static(path.join(__dirname,'../public')))


// app.get('/',(req,res)=>{
//     res.send("chat app")
// })

//let count=0

// if 5 connections then it runs 5 times
io.on('connection',(socket)=>{
    console.log("new websocket connection")
   

    socket.on('join',(options,callback)=>{
       const {error,user}= addUser({id:socket.id,...options})
       if(error){
        return callback(error)
       }
        socket.join(user.room)
        socket.emit('message',generateMessage('Admin',"welcome!"))
        socket.broadcast.to(user.room).emit('message',generateMessage('Admin',`${user.username} has joined`))
        io.to(user.room).emit('roomData',{
            room:user.room,
            users:getUsersinRoom(user.room)
        })
   // callback()
    })



    socket.on('submitMessage',(msg,callback)=>{
      
        const filter = new Filter()
        if(filter.isProfane(msg)){
            return callback("profanity is not allowed")
        }
          const user=getUser(socket.id)
        io.to(user.room).emit('message',generateMessage(user.username,msg))
        callback()
        
    })

    socket.on('geoLocation',(locat,callback)=>{
        const user=getUser(socket.id)
        // io.emit('message',`Location: lat:${locat.latitude} long:${locat.longitude}`)
         io.to(user.room).emit('locationMessage',generateLocationMessage(user.username,`https://google.com/maps?q=${locat.latitude},${locat.longitude}`))
         callback()
        
    })


    socket.on('disconnect',()=>{
        const user=removeUser(socket.id)
        console.log(user)
        if(user)
         io.to(user.room).emit('message',generateMessage('Admin',`${user.username} has left from ${user.room}`))
        io.to(user?.room).emit('roomData',{
            room:user?.room,
            users:getUsersinRoom(user?.room)
        })
    })
    // socket.emit('countUpdated',count)
    // socket.on('increment',()=>{
    //     count++
    //     // only to single connection
    //     socket.emit('countUpdated',count)
    //     // emit to every connection
    //     io.emit('countUpdated',count)
    // })
})

server.listen(PORT,()=>{
    console.log("chat-app is loading at port 3000")
})

