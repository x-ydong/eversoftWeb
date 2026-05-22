export default {
  componentUpdated(e, o) {
    //   因为表格的show-overfllow-tooltip与动态列宽有冲突 所以用自定义指令动态修改cell的宽 使用: v-cellwidth='item.width'
    if (o.value < 50) {
      e.parentNode.style.width = '50px'
    } else {
      e.parentNode.style.width = `${o.value}px`
    }
  }
}

