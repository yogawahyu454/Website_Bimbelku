import axios from 'axios';

// Pastikan URL-nya mengarah ke Laravel (Port 8000)
const API_URL = 'http://127.0.0.1:8000/api';

export const getTeacherDetail = async (id: string) => {
    try {
        const response = await axios.get(`${API_URL}/teachers/${id}`);
        return response.data;
    } catch (error) {
        console.error("Gagal ambil data guru:", error);
        throw error;
    }
};