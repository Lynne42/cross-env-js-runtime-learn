console.log("=== Running in Browser ===");
import { fetchFlightsRealTimeApi } from './utils/fetchApi.js';
import { performanceMeasure } from './utils/measure.js';
import { originHistoryApi, matchRouteHistoryApi, qiantaoRouteHistoryApi } from './utils/historyAPI.js';

// fetchAPI demo
async function demoFetchAPI() {
    await performanceMeasure('fetch test: demoFetchAPI', async () => {
        await fetchFlightsRealTimeApi({
            access_key: window.accessKey,
        });
    });
}
// demoFetchAPI();


/**
 * history api
*/
async function demoHistoryAPI() {
    // 使用原始的history api实现一个简单的路由切换
    // originHistoryApi();

    // 使用正则匹配路由树，渲染匹配到的路由
    // matchRouteHistoryApi();

    // 嵌套路由树，通常由开发人员开发的时候，定义的是一个嵌套的路由结构
    qiantaoRouteHistoryApi()

}
demoHistoryAPI()