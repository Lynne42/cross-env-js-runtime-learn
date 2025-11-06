# 公共API
从网络中获取公共API用来在项目demo中使用和测试
这里选用的公共API是[免费、实时的航班状态和全球航空数据 API](https://github.com/public-apis/public-apis?tab=readme-ov-file)
1. 网站地址：https://aviationstack.com/dashboard
2. api访问秘钥: 注册网站后生成
3. api接口文档：https://grey-escape-532365.postman.co/workspace/f933beaf-9a7c-42e2-a4ed-075411ba456c/collection/17182926-b2dd9608-5960-43ea-925e-3f215375fc75

有访问限制次数

# 功能
## node.js
1. 跨运行时fetch网络请求: /utils/fetchAPI.js
2. node.js fs文件处理：/utils/fsAPI.js
   读取本地json文件，整理数据内容，并生成csv文件

## 浏览器
1. history API: 无刷新页面，实现局部内容更新，是当前前端SPA路由的底层原理