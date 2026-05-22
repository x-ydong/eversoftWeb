
<template>
  <!-- eslint-disable vue/require-component-is -->
  <component v-bind="linkProps(to)">
    <slot />
  </component>
</template>

<script>
import { isExternal } from '@/utils/validate'

export default {
  props: {
    to: {
      type: String,
      required: true
    },
    flag: {
      type: Boolean,
      required: true
    }
  },
  methods: {
    linkProps(url) {
      if (isExternal(url)) {
        return {
          is: 'a',
          href: url,
          target: '_blank',
          rel: 'noopener'
        }
      } else if (this.flag) {
        // 新标签开启页面
        return {
          is: 'router-link',
          target: '_blank',
          rel: 'opener', // noopener或者opener 如果用noopener 新开的页面就无法获得前一个页面控制权的控制权 所以就会丢失cookie中的数据
          to: { path: url }
        }
      }
      return {
        is: 'router-link',
        to: url
      }
    }
  }
}
</script>
