


// 匹配路由，返回匹配到的路由信息
const matchRoute = (routes, pathname) => {
    /**
     * ([^/]+) : 匹配任意的非/的字符串
     * paramNames: 保存一个路由中的所有动态参数名称
     * regexPath: 将路由转换为一个正则表达式， 使用([^/]+) 来替换 :id
     *            比如 '/posts/:id'  ---> /posts/([^/]+)
     * replace(/\//g, '\\/'): 将路由中的正斜杠/替换成转义后的正斜杠 \/
    */
    for (let route of routes) {
        const paramNames = [];
        const regexPath = route.path
            .replace(/:[^/]+/g, (m) => {
                paramNames.push(m.slice(1))
                return '([^/]+)'
            })
            .replace(/\//g, '\\/')

        const regex = new RegExp(`^${regexPath}$`);
        const match = pathname.match(regex);
        if (match) {
            // 将参数值和参数名组成的列表转换成一个键值对对象
            const params = Object.fromEntries(
                // 将参数名称与参数值一一对应
                paramNames.map((n, i) => [n, match[i + 1]])
            )
            return { ...route, params }
        }
    }
    return null
}

// 渲染指定组件
const renderDom = (component, params) => {
    const div = document.createElement('div')
    div.innerHTML = `component: ${component}, params: ${JSON.stringify(params)}`;
    div.style = 'border: solid 1px #ccc; padding: 4px;'
    document.getElementById('route').append(div)
}

// 生成组件html
const createHtml = (component, params, children) => {
    const html = `<div>component: ${component}, params: ${JSON.stringify(params)}${children}</div>`
    return html
}

// 渲染404组件
const renderDom404 = () => {
    const div = document.createElement('div')
    div.innerHTML = `未找到任何路由`;
    document.getElementById('route').append(div)
}

/**
 * 一个简单的基于history api实现的前端路由
*/
export function originHistoryApi() {
    const routes = {
        '/home': () => document.getElementById('route').innerHTML = 'Home',
        '/about': () => document.getElementById('route').innerHTML = 'about',
    }

    // 根据url渲染对应路由
    function render() {
        const path = window.location.pathname;
        console.log(`now path:${path}`)
        if (path === '/') {
            return
        }
        const renderFn = routes[path] || (() => document.getElementById('route').innerHTML = '404')
        renderFn()
    }

    // 监听浏览器前进后退按钮事件
    window.addEventListener('popstate', render)

    // 触发路由切换
    document.addEventListener('click', (e) => {
        const a = e.target.closest('a[href]')
        if (a) {
            e.preventDefault()
            // 修改导航栏url
            history.pushState({}, '', a.href)
            // 根据导航栏url渲染对应的页面： 路由匹配原则
            render()
        }
    })

    window.addEventListener('load', () => {
        const div = document.getElementById('root');

        const routes = ['/home', '/about']

        const lis = routes.map(route => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            const name = route.slice(1)
            a.href = route;
            a.innerHTML = route;
            a.className = name;
            div.append('\n')
            li.style = 'border-bottom: solid 1px #ccc; padding-block: 4px;'
            li.append(a);
            return li
        })
        const ul = document.createElement('ul');
        ul.style = 'list-style: none;'
        lis.forEach(l => ul.append(l))

        div.append(ul)

        render()
    })
}

/**
 * 路由匹配，模拟框架实现路由到组件的匹配和渲染
*/
export function matchRouteHistoryApi() {
    const routes = [
        { path: '/', component: 'Home' },
        { path: '/posts', component: 'PostList' },
        { path: '/posts/:id', component: 'PostDetail' },
        { path: '/users/:userId/friends/:friendId', component: 'FriendDetail' },
    ]

    // 根据匹配路由渲染组件
    const render = () => {
        const path = window.location.pathname;
        console.log(`now path:${path}`)
        const nowRoute = matchRoute(routes, path);

        if (!!nowRoute) {
            const { path: pathname, component, params } = nowRoute;
            history.pushState(params, '', path)
            renderDom(component, params)
        } else {
            renderDom404()
        }
    }

    // 监听浏览器前进后退按钮事件
    window.addEventListener('popstate', render)

    window.addEventListener('load', () => {
        render()
    })
}


/**
 * 嵌套路由, 模拟框架定义嵌套路由，实现路由到组件的匹配和渲染
*/
export function qiantaoRouteHistoryApi() {
    const initRoutes = [
        {
            path: '/login',
            component: 'Login'
        },
        {
            path: '/',
            component: 'layout',
            children: [
                {
                    path: '/about',
                    component: 'About',
                },
                {
                    path: '/dashboard',
                    component: 'DashboardLayout',
                    children: [
                        { path: '/', component: 'DashboardHome' },
                        { path: '/settings', component: 'DashboardSettings' },
                    ],
                },
                {
                    path: '/posts',
                    component: 'Posts',
                    children: [
                        { path: '/:id', component: 'PostsID', }
                    ]
                },
                {
                    path: '/posts/:id/edit',
                    component: 'PostsIDEdit',
                },
            ]
        },
    ]

    const handleFlatRoute = (routeTree, parent) => {
        let routes = []
        for (let route of routeTree) {
            if (route.children && route.children.length) {
                const nowRoute = {
                    path: parent && parent !== '/' ? parent + route.path : route.path,
                    component: route.component,
                }
                if (parent) {
                    nowRoute.parent = parent
                }
                routes.push(nowRoute)
                routes = [...routes, ...handleFlatRoute(route.children, route.path)]
            } else {
                const nowRoute = {
                    ...route,
                    path: parent && parent !== '/' ? parent + route.path : route.path,
                }
                if (parent) {
                    nowRoute.parent = parent
                }
                routes.push(nowRoute)
            }
        }
        return routes
    }

    // 嵌套路由平铺，便于 组件 <--> url 匹配
    const flatRoute = handleFlatRoute(initRoutes)


    const render = () => {
        const path = window.location.pathname;
        console.log(`now path:${path}`)
        const nowRoute = matchRoute(flatRoute, path);

        if (!!nowRoute) {
            const all = [nowRoute]
            let parent = nowRoute.parent;
            /**
             * 递归找到所有父组件，因为这里组件是嵌套关系，子组件需要渲染到父组件的对应位置
             * 如果我们严格按照子组件与url路由段的映射关系，实际上url路由段完全能找到嵌套关系，比如
             * /posts/id
             *  - /应该对应路由/, 渲染他对应的路由 layout
             *  - /posts 对应路由/posts,渲染它对应的路由 posts
             *  - /id    对应路由/posts/:id, 渲染它对应的路由 PostsID
            */
            while (parent) {
                const parentRoute = matchRoute(flatRoute, parent);
                all.unshift(parentRoute)
                parent = parentRoute?.parent;
            }

            /**
             * all里面保存的便是整个页面的嵌套关系，比如路由 /posts/1
             * 0: {path: '/', component: 'layout', params: {…}}
             * 1: {path: '/posts', component: 'Posts', parent: '/', params: {…}}
             * 2: {path: '/posts/:id', component: 'PostsID', parent: '/posts', params: {…}}
             * 
             * 表示这个路由需要渲染的组件层级关系
             * <layout>
             *    <posts>
             *        <PostsID></PostsID>
             *    </posts>
             * </layout>
             * 1. 这个在react中，比如layout是全局的已经渲染过了， 那么DOM便是复用的关系，只需要在对应的位置渲染出 posts及其子组件即可
             * 2. 在原生html中，也是在layout中的占位符位置渲染出posts， 在posts的占位符位置渲染出 PostsID
             * 比如在当前html案例中，layout是公共的基础路由/的组件，包含header, nav, container(占位符，渲染对应的子组件)
             * - 当访问/posts/1时，发现最终他的父组件是/, 那么layout布局不变，
             *      - 在layout component位置(这里是组件占位符的位置)渲染父组件/posts
             *      - 在posts组件的占位符位置渲染出/posts/1详情信息，假设布局是左侧posts列表，点击后后侧显示 对应的详情，那么/posts/1组件最终渲染在右侧
             * 
             * - 当访问/login时， 发现他没有父组件，这个时候要完全替换入口div#root的内容，layout也会注销，因为这是完全不同的布局，不能公用布局
            */

            history.pushState('', '', path)
            // 嵌套渲染
            let html = '';
            let len = all.length - 1;
            console.log(all)
            while (len >= 0) {
                const nowRoute = all[len];
                html = createHtml(nowRoute.component, nowRoute.params, html)
                len--
            }
            // 渲染到不同的layout下
            if (all[0].path === '/') {
                document.getElementById('layoutComponent').innerHTML = html
            } else {
                document.getElementById('qiantao').innerHTML = html
            }

        } else {
            renderDom404()
        }
    }

    // 监听浏览器前进后退按钮事件
    window.addEventListener('popstate', render)

    window.addEventListener('load', () => {

        // 路由切换，只切换layout子路由
        document.body.addEventListener('click', (e) => {
            if (e.target.tagName === 'A') {
                navigate(e, e.target.getAttribute('href'))
            }
        })
        render()
    })
}


/**
 * react router实现路由到组件的响应式更新
 * 原生history API有两种方式知道路由变化
 * 1. 手动调用history API: history.pushState(), history.replaceState(),这个是手动调用的，无法通过事件监听到，也不出触发 popstate事件
 * 2. 监听popstate事件(当浏览器点击前进后退按钮的时候，url会改变)， window.addEventListener("popstate", (event) => { alert(`位置：${document.location}，状态：${JSON.stringify(event.state)}`);});
 * 框架要想做到 url改变同步更新对应的组件， 必须要知道监听到上面的两种触发情况
 * 情况1： history API这种无法通过事件监听，那么必须封装这个API，与组件关联起来
 * 情况2： 依然可以通过事件来监听改变
 * 
 * 中间使用通知机制，将监听到的改变 通知组件渲染层
*/

export function historyComponentResponsive() {

    // RouterCore.js
    /**
     * 实现了对原生history router的封装
     * 实现一个通知订阅者机制，当路由发生变化时，得到新的location, 并通知订阅者
     * 那么在react中，react代表的是响应式UI, 就需要订阅 这个location, 并实现随着location的改变而改变
     * react有一个useSyncExternalStore API, 用来订阅外部数据，可以依赖这个api来订阅location
    */
    class Router {
        constructor() {
            this.listeners = new Set()
            this.location = this.getLocation()
            window.addEventListener('popstate', this.handlePopState)
        }

        getLocation() {
            return {
                pathname: window.location.pathname,
                search: window.location.search,
                hash: window.location.hash,
            }
        }

        handlePopState = () => {
            this.location = this.getLocation()
            this.notify()
        }

        subscribe(fn) {
            this.listeners.add(fn)
            return () => this.listeners.delete(fn)
        }

        notify() {
            for (const fn of this.listeners) fn()
        }

        getSnapshot = () => this.location

        // 封装一个navigate导航，内部调用history API触发url更新
        navigate = (toHref, replace = false) => {
            if (replace) {
                history.replaceState({}, '', toHref)
            } else {
                history.pushState({}, '', toHref)
            }
            // 通知订阅location信息的订阅者
            notify(this.location)
        }
    }


    /**
     * 为react实现一个订阅者，订阅Router location
     * 也就是提供一个react-router
     * 1. 一个提供route的上下文： BrowserRouter
     * 2. 路由跳转： 
     *      - 声明式路由 <Link>
     *      - 命令式路由 useNavigate
     * 3. 路由注册，路由嵌套渲染
     *      - Routes
     *      - Route
     * 4. 组件订阅
    */
    // 在react-router路由，向使用者比如react传递router实例，封装常用的路由数据 useLocation, useParams等
    const RouterContext = React.createContext(null)

    // 这里是一个router上下文的封装，需要在组件顶层使用， 比如react App层用RouterProvider包裹路由组件
    function RouterProvider({ children }) {
        const history = useMemo(() => new Router(), [])

        const [state, setState] = React.useState({
            location: history.getLocation(),
        })

        return (
            <RouterContext.Provider value={{ location: state.location }}>
                {children}
            </RouterContext.Provider>
        )
    }

    function useLocation() {
        const router = useContext(RouterContext)
        return useSyncExternalStore(router.subscribe.bind(router), router.getSnapshot)
    }

    // 基于useLocation封装的useParams, 得到的是匹配后的动态参数信息
    function useParams() {
        const { pathname } = useLocation()
        return router.matchRoute(pathname).params
    }

    // 封装路由跳转 Link, navigate
    function Link({ to, children }) {
        const router = useContext(RouterContext)
        return (
            <a
                href={to}
                onClick={(e) => {
                    e.preventDefault()
                    router.navigate(to)
                }}
            >
                {children}
            </a>
        )
    }

    function useNavigate() {
        const router = useContext(RouterContext)
        const navigate = router.navigate;
        return navigate
    }



    /***
     * 在react中使用react-router, 将router上下文信息通过context提供给react组件
    */
    <RouterProvider>
        <App>
            <Router>
                <Route path="/login" component={<Login/>}></Route>
                <Route path="/" component={<AppLayout/>}>
                    <Route path="/dashboard" component={<Dashboard/>}></Route>
                    <Route path="/posts" component={<PostsComponent />}>
                        <Route path="/posts/:id" component={<PostsIdComponent />}></Route>
                    </Route>
                    <Route path="/about"></Route>
                </Route>
            </Router>
        </App>
    </RouterProvider>

    /**
     * RouterProvider 提供封装history, 提供上下文router
     * Router 集合所有注册的route，维护一个展平的所有route, 通过location.pathname 匹配需要渲染的route
     * <AppLayout>
     *      <Dashboard></Dashboard>
     * </AppLayout>
     * 有react进行DOM diff实现局部更新
    */
}

