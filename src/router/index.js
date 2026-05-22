import router from "./routers";
import store from "@/store";
import Config from "@/settings";
import NProgress from "nprogress"; // progress bar
import "nprogress/nprogress.css"; // progress bar style
import { getToken } from "@/utils/auth"; // getToken from cookie
import { buildMenus } from "@/api/system/menu";
import { filterAsyncRouter } from "@/store/modules/permission";
import { getNonRead, getAllTodo } from "@/api/websocket";
import qs from "qs";
NProgress.configure({ showSpinner: false }); // NProgress Configuration

const whiteList = [
  "/login",
  "/statistics/report",
  "/statistics/production",
  "/statistics/kanban",
  "/statistics/production",
  "/statistics/workshopEquipment",
  "/statistics/AbnormalProduction",
  "/statistics/QualityAnalysis",
  "/statistics/productDetails",
  "/statistics/DeliveryManagement",
  "/statistics/SummaryOfProduction",
  "/statistics/LargeLoadScreen",
  "/statistics/productDetails",
]; // no redirect whitelist

router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    if (to.path === "/login" || to.path === "/authorization") {
      document.title = to.meta.title;
    } else {
      document.title = to.meta.title + " - " + Config.title;
    }
  }
  NProgress.start();
  if (getToken()) {
    // 已登录且要跳转的页面是登录页
    if (to.path === "/login") {
      next({ path: "/" });
      NProgress.done();
    } else {
      if (store.getters.roles.length === 0) {
        store
          .dispatch("GetInfo")
          .then((res) => {
            loadMenus(next, to);
          })
          .catch((err) => {
            console.log(err);
            store.dispatch("LogOut").then(() => {
              location.reload();
            });
          });
        // 登录时未拉取 菜单，在此处拉取
      } else if (store.getters.loadMenus) {
        // 修改成false，防止死循环
        store.dispatch("updateLoadMenus").then((res) => {});
        loadMenus(next, to);
      } else if (!sessionStorage.getItem('LAYOUT_DATA')) {
        // 如果布局数据为空，重新拿
        next();
        store.dispatch("GetLayoutData").then((res) => {});
      } else {
        next();
      }
    }
  } else {
    /* 没有 token*/
    if (whiteList.indexOf(to.path) !== -1) {
      // 在免登录白名单，直接进入
      next();
    } else {
      window.localStorage.removeItem("dbName");
      window.sessionStorage.removeItem("dbName");
      window.localStorage.removeItem("factoryId");
      window.sessionStorage.removeItem("factoryId");
      // 授权页面也无需登陆
      if (to.path === "/authorization") {
        next();
      } else {
        const query = to.query || {};
        query.redirect = to.path; //fullPath
        next(`/login?${qs.stringify(query, { indices: false })}`);
        NProgress.done();
      }
    }
  }
});

export const loadMenus = (next, to) => {
  buildMenus().then((res) => {
    const asyncRouter = filterAsyncRouter(res.data.content);
    /* console.log(asyncRouter); */
    asyncRouter.push({ path: "*", redirect: "/404", hidden: true });
    store.dispatch("GenerateRoutes", asyncRouter).then(() => {
      // 存储路由
      router.addRoutes(asyncRouter); // 动态添加可访问路由表
      next({ ...to, replace: true });
    });
  });
};

router.afterEach(() => {
  NProgress.done();
});
function wsMessage({ data }) {
  getNonRead();
  getAllTodo();
}
function wsClose() {
  wsError();
}
