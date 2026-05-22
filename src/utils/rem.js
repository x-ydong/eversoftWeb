function getWinSize() {
  let width = document.documentElement.clientWidth;
  // 假设设计稿宽度为750px
  // 假设已知根元素我们设置为100px（这里设置100方便后续我们好计算）
  // 动态设置根元素html的fontSize
  document.documentElement.style.fontSize = 100 * (width / 1920) + "px";
}
//进入页面默认获取一次
getWinSize();
//当页面窗口视图改变的时候再次执行
window.onresize = getWinSize;
