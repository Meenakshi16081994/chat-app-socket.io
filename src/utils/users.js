const Users=[]

// addUser, removeUser, getUser,getUsersInRoom

const addUser=({id,username,room})=>{
    // Clean the data
    username=username.trim().toLowerCase()
    room=room.trim().toLowerCase()
    if(!username || !room){
        return {
            error:"Username and room are required!"
        }
    }

    // check for existing user
    const existingUser=Users.find((user)=>{
        return user.room === room && user.username===username
    })

    //Validate username
    if(existingUser){
        return {
            error:'Username is in use'
        }
    }

    //store user
    const user={id,username,room}
   Users.push(user)
   return {user}
}

const removeUser=(id)=>{
    const index=Users.findIndex((user)=>user.id == id)
    if(index!==-1)
        return Users.splice(index,1)[0]

}

const getUser=(id)=>{
    return Users.find((user)=>user.id ===id)
}

const getUsersinRoom=(room)=>{
   return Users.filter(user=>user.room==room)
}

module.exports={
    addUser,
    removeUser,
    getUser,
    getUsersinRoom
}

// addUser({
//     id:22,
//   username:'Andrew',
//   room:"budget"
// })

// addUser({
//     id:23,
//   username:'Meena',
//   room:"budget"
// })
// addUser({
//     id:24,
//   username:'rakhi',
//   room:"finance"
// })
// //removeUser(22)

// console.log(removeUser(22),"removed")