const { createClient } = require('redis');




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
