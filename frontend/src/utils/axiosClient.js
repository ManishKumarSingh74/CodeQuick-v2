import axios from "axios"
const axiosClient = axios.create({
    baseURL: 'https://codequick-v2-rhha.onrender.com',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});

export default axiosClient;
