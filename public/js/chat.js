//socket on client
const socket=io()

//Elements

const $messageForm=document.querySelector('#submit')
const $messageFormInput=$messageForm.querySelector('input')
const $messageFormButton=$messageForm.querySelector('button')
const $geoLocationButton=document.querySelector('#send-location')
const $messages=document.querySelector('#messages')

//Templates
const messageTemplate=document.querySelector('#message-template').innerHTML
const locationTemplate=document.querySelector('#location-template').innerHTML
const sidebarTemplate=document.querySelector('#sidebar-template').innerHTML

//Options
const {username,room}= Qs.parse(location.search,{ignoreQueryPrefix:true})

const autoscroll = () => {
    // New message element
    const $newMessage = $messages.lastElementChild

    // Height of the new message
    const newMessageStyles = getComputedStyle($newMessage)
    const newMessageMargin = parseInt(newMessageStyles.marginBottom)
    const newMessageHeight = $newMessage.offsetHeight + newMessageMargin

    // Visible height
    const visibleHeight = $messages.offsetHeight

    // Height of messages container
    const containerHeight = $messages.scrollHeight

    // How far have I scrolled?
    const scrollOffset = $messages.scrollTop + visibleHeight

    if (containerHeight - newMessageHeight <= scrollOffset) {
        $messages.scrollTop = $messages.scrollHeight
    }
}

socket.on('message',(message)=>{
    console.log(message)
    const html=Mustache.render(messageTemplate,{
        username:message.username,
        message:message.text,
        createdAt:moment(message.createdAt).format('h:mm a')
    })
    $messages.insertAdjacentHTML('beforeend',html)
    autoscroll()
})

socket.on('locationMessage',(url)=>{
    //console.log(url)
     const html=Mustache.render(locationTemplate,{
        username:url.username,
        url:url.url,
        createdAt:moment(url.createdAt).format('h:mm a')
    })
    $messages.insertAdjacentHTML('beforeend',html)
    autoscroll()
})

socket.on('roomData',({room,users})=>{
    const html=Mustache.render(sidebarTemplate,{
      room,users
    })
    document.querySelector('#sidebar').innerHTML=html
})

$messageForm.addEventListener('submit',(e)=>{
    // console.log("clicked")
    e.preventDefault()
    $messageFormButton.setAttribute('disabled',"disabled")
    const message=e.target.elements.message.value
    // const message=document.querySelector('input').value
    socket.emit('submitMessage',message,(error)=>{
           $messageFormButton.removeAttribute('disabled')
           $messageFormInput.value=''
           $messageFormInput.focus()
        if(error) return console.log(error)
        console.log("message has been delivered")
    })
})

$geoLocationButton.addEventListener('click',()=>{

    if(!navigator.geolocation){
        return alert('Geolocation is not supported by your browser')
    }
    $geoLocationButton.setAttribute('disabled','disabled')
    navigator.geolocation.getCurrentPosition((position)=>{
   console.log(position)
   socket.emit('geoLocation',{
    latitude:position.coords.latitude,
    longitude:position.coords.longitude
   },()=>{
    console.log("location shared")
      $geoLocationButton.removeAttribute('disabled')
   })
    })
})

socket.emit('join',{username,room},(error)=>{
    if(error){
        alert(error)
        location.href='/'
    }
})


// for count
// socket.on('countUpdated',(count)=>{
//     console.log("count has been updated",count)
// })

// document.querySelector('#increment').addEventListener('click',()=>{
//     console.log("clicked")
//     socket.emit('increment')
// })