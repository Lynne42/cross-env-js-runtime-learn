console.log("=== Running in Node ===");
import dotenv from 'dotenv';
import { fetchFlightsRealTimeApi } from './utils/fetchApi.js';
import { performanceMeasure } from './utils/measure.js';
import { nodeStartMain } from './utils/fsAPI.js';

dotenv.config();

// fetchAPI demo
async function demoFetchAPI() {
    await performanceMeasure('fetch test: demoFetchAPI', async () => {
        console.log('ACCESS_KEY:', process.env.ACCESS_KEY);
        await fetchFlightsRealTimeApi({
            access_key: process.env.ACCESS_KEY,
        });
    });
}
// demoFetchAPI();


/**
 * 加载并解析本地json数据
*/
async function demoLoadFile() {
    nodeStartMain()
}

demoLoadFile();