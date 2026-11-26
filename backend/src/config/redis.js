const { createClient } = require('redis');


// const redisClient = createClient({
//     username: 'default',
//     password: 'tSj6g9OkCli2tCBh281zOcIi8GEHqr72',
//     socket: {
//         host: 'redis-18729.crce179.ap-south-1-1.ec2.cloud.redislabs.com',
//         port: 18729
//     }
// });


const redisClient = createClient({
    username: 'default',
    password: '7pIgdndkk6fVNY0vfjf5lbw4uzTaQDKz',
    socket: {
        host: 'redis-17038.c61.us-east-1-3.ec2.cloud.redislabs.com',
        port: 17038
    }
});



redisClient.on("error", (err) => {
  console.error("Redis Client Error:", err);
});

redisClient.on("connect", () => {
  console.log("Redis connected");
});

module.exports = redisClient
