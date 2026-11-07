const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require("express");

const app = express();
const main = require("./config/db");
const cookieParser = require('cookie-parser');
const authRouter = require("./routes/userAuth")
const redisClient = require("./config/redis")
const problemRouter = require('./routes/problemCreator')
const submitRouter = require('./routes/submit')
const aiRouter = require('./routes/aiChatting')
const cors = require('cors')


app.use(cors({
    origin: [
        'https://codequick-v2-rhha.onrender.com',
        'http://localhost:5173'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

app.use(express.json())
app.use(cookieParser());
app.use('/user', authRouter)
app.use('/problem', problemRouter)
app.use('/submission', submitRouter)
app.use('/ai', aiRouter)

const initializeConnection = async () => {
    try {
        await Promise.all([main(), redisClient.connect()])
        console.log("Db is connected")
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log("Server listening at port number: " + PORT);
        })

    }
    catch (err) {
        console.log("Error : " + err.message)
    }
}

initializeConnection()

// main().then(()=>{
//     app.listen(process.env.PORT, ()=>{
//         console.log("Server listening at port number: "+process.env.PORT);
//     })
// })
// .catch((err)=>{
//     console.log("Error : "+err)
// })


