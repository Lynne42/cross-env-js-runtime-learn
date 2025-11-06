const baseUrl = 'http://api.aviationstack.com/v1/';

// 一个fetch示例，获取实时航班数据
export async function fetchFlightsRealTimeApi({
    access_key,
}) {
    const endpoint = 'flights';
    const url = `${baseUrl}${endpoint}?access_key=${access_key}`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Network response was not ok: ${response.status}`);
        }
        const data = await response.json();
        
        console.log('Real-time flight data:', data);
    } catch (error) {
        console.error('Error fetching flight data:', error);
    }

}

