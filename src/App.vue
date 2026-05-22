<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App',
  mounted() {
    /* 此处实现了多页面共享session的dbname和id如有需要添加继续加else if即可 */
    window.localStorage.setItem('constant', Date.now().toString())
    window.addEventListener(
      'storage',
      function(event) {
        if (!event.newValue) {
          return
        }
        if (event.key === 'constant') {
          localStorage.setItem(
            'dbName',
            sessionStorage.getItem('dbName')
          )
          localStorage.setItem(
            'factoryId',
            sessionStorage.getItem('factoryId')
          )
          localStorage.removeItem('dbName')
          localStorage.removeItem('factoryId')
        } else if (event.key === 'dbName') {
          sessionStorage.setItem('dbName', event.newValue)
        } else if (event.key === 'factoryId') {
          sessionStorage.setItem('factoryId', event.newValue)
        }
      }
    )
  }

}
</script>

<style lang="scss">
#app,
html {
  font-family: "Microsoft YaHei UI", Arial, "Times New Roman", "SimSun",
    "sans-serif";
  // text-shadow: transparent 0px 0px 0px, rgba(0, 0, 0, 1) 0px 0px 0px,
  //   rgba(0, 0, 0, 1) 0px 0px 0px !important;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
// layer弹窗 层级样式
// .vl-notify {
//   z-index: 2006!important;
//  }
</style>
